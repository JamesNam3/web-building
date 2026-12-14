import { tr } from '../../i18n'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import CenterFocusStrongOutlinedIcon from '@mui/icons-material/CenterFocusStrongOutlined'
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { ProjectItem, Skill, SkillCategory, SkillNetworkNode, SkillSettings } from '../../data/types'
import { categoryOf } from '../../lib/skills'
import { tokens } from '../../theme'

interface Props {
  network: SkillSettings['network']
  skills: Skill[]
  categories: SkillCategory[]
  projects: ProjectItem[]
  onOpenSkill: (id: string) => void
  onOpenProject: (id: string) => void
}

const W = 820
const H = 540
const CX = W / 2
const CY = H / 2

function nodeSkills(node: SkillNetworkNode, skills: Skill[]) {
  return skills
    .filter((s) => s.status !== 'interest' && (node.categoryIds.includes(s.category) || node.skillIds.includes(s.id)))
    .sort((a, b) => Number(b.featured) - Number(a.featured) || (b.level ?? -1) - (a.level ?? -1))
}

function Detail({ node, skills, categories, projects, onOpenSkill, onOpenProject }: { node: SkillNetworkNode } & Omit<Props, 'network'>) {
  const list = nodeSkills(node, skills)
  const ids = new Set(list.flatMap((s) => s.relatedProjects))
  const related = projects.filter((p) => ids.has(p.id))
  const evidence = [...new Set(list.filter((s) => s.featured || (s.level ?? 0) >= 85).flatMap((s) => s.evidence))].slice(0, 4)
  return (
    <motion.div key={node.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22 }}>
      <Typography className="mono" sx={{ fontSize: 11.5, letterSpacing: '0.08em', textTransform: 'uppercase', color: tokens.muted }}>
        {node.label}
      </Typography>
      <Typography component="h4" sx={{ fontSize: { xs: 22, md: 26 }, fontWeight: 700, letterSpacing: '-0.025em', mt: 0.5 }}>
        {node.ko}
      </Typography>
      <Typography sx={{ fontSize: 15, color: tokens.ink2, mt: 1 }}>{node.description}</Typography>

      <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: tokens.muted, mt: 2.5, mb: 1 }}>{tr('세부 기술', 'Skills')} · {list.length}</Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.6 }}>
        {list.map((s) => (
          <Chip
            key={s.id}
            size="small"
            label={s.name}
            onClick={() => onOpenSkill(s.id)}
            icon={<Box component="span" sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: `${categoryOf(s, categories).color} !important`, ml: '8px !important' }} />}
            sx={{ bgcolor: s.featured ? tokens.accentSoft : tokens.surfaceSunken, fontWeight: s.featured ? 700 : 500, fontSize: 12.5 }}
          />
        ))}
      </Box>

      {evidence.length > 0 && (
        <>
          <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: tokens.muted, mt: 2.5, mb: 0.75 }}>{tr('연구·실무 활동', 'Research & practice')}</Typography>
          <Box component="ul" sx={{ m: 0, pl: 2.25, display: 'grid', gap: 0.4, fontSize: 14, color: tokens.ink, '& li::marker': { color: tokens.sage } }}>
            {evidence.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </Box>
        </>
      )}

      {related.length > 0 && (
        <>
          <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: tokens.muted, mt: 2.5, mb: 0.75 }}>{tr('관련 프로젝트', 'Related projects')}</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
            {related.map((p) => (
              <ButtonBase key={p.id} onClick={() => onOpenProject(p.id)} sx={{ px: 1.25, py: 0.6, borderRadius: 1.5, border: `1px solid ${tokens.line}`, fontSize: 13.5, fontWeight: 600, '&:hover': { borderColor: tokens.ink } }}>
                {p.title}
              </ButtonBase>
            ))}
          </Box>
        </>
      )}
    </motion.div>
  )
}

/** 전문 영역 네트워크 — 데스크톱: 확대·축소·이동 가능한 그래프 / 모바일: 간결한 영역 목록 */
export default function SkillNetwork(props: Props) {
  const { network, skills } = props
  const desktop = useMediaQuery('(min-width:900px)')
  const [active, setActive] = useState(network.nodes[0]?.id ?? '')
  const [hover, setHover] = useState<string | null>(null)
  const [view, setView] = useState({ k: 1, x: 0, y: 0 })
  const drag = useRef<{ id: number; sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)

  const pos = useMemo(() => {
    const n = network.nodes.length
    return new Map(network.nodes.map((node, i) => {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2
      return [node.id, [CX + Math.cos(a) * 300, CY + Math.sin(a) * 200] as [number, number]]
    }))
  }, [network.nodes])

  // React 의 onWheel 은 passive 라 preventDefault 가 안 된다 → 직접 등록.
  // 페이지 스크롤을 가로채지 않도록 Ctrl/⌘ + 휠에서만 확대
  useEffect(() => {
    const el = svgRef.current
    if (!desktop || !el) return
    const onWheel = (e: globalThis.WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      const r = el.getBoundingClientRect()
      const px = ((e.clientX - r.left) / r.width) * W
      const py = ((e.clientY - r.top) / r.height) * H
      const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12
      setView((v) => {
        const k = Math.min(2.4, Math.max(0.7, v.k * factor))
        const f = k / v.k
        return { k, x: px - (px - v.x) * f, y: py - (py - v.y) * f }
      })
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [desktop])

  const current = network.nodes.find((n) => n.id === active) ?? network.nodes[0]
  const focus = hover ?? active
  if (!current) return null

  if (!desktop) {
    return (
      <Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 1, mb: 3 }} role="tablist" aria-label={tr('전문 영역', 'Areas of expertise')}>
          {network.nodes.map((n) => {
            const on = n.id === current.id
            return (
              <ButtonBase
                key={n.id}
                role="tab"
                aria-selected={on}
                onClick={() => setActive(n.id)}
                sx={{ justifyContent: 'space-between', textAlign: 'left', px: 1.5, py: 1.25, borderRadius: 2, border: `1px solid ${on ? tokens.navy : tokens.line}`, bgcolor: on ? tokens.navy : tokens.surface, color: on ? tokens.bg : tokens.navy, fontSize: 14, fontWeight: 700 }}
              >
                {n.ko}
                <Box component="span" className="mono" sx={{ fontSize: 12, opacity: 0.7 }}>
                  {nodeSkills(n, skills).length}
                </Box>
              </ButtonBase>
            )
          })}
        </Box>
        <AnimatePresence mode="wait">
          <Detail node={current} {...props} />
        </AnimatePresence>
      </Box>
    )
  }

  // ── 확대·이동 ──
  const zoomAt = (factor: number, px = CX, py = CY) =>
    setView((v) => {
      const k = Math.min(2.4, Math.max(0.7, v.k * factor))
      const f = k / v.k
      return { k, x: px - (px - v.x) * f, y: py - (py - v.y) * f }
    })
  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    if ((e.target as Element).closest('.net-node')) return
    drag.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: view.x, oy: view.y, moved: false }
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // 캡처를 못 해도 이동은 된다 (SVG 밖으로 나가면 멈출 뿐)
    }
  }
  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const r = svgRef.current!.getBoundingClientRect()
    const dx = ((e.clientX - d.sx) / r.width) * W
    const dy = ((e.clientY - d.sy) / r.height) * H
    if (Math.abs(dx) + Math.abs(dy) > 2) d.moved = true
    setView((v) => ({ ...v, x: d.ox + dx, y: d.oy + dy }))
  }
  const onUp = () => {
    drag.current = null
  }
  const onKeyNode = (e: KeyboardEvent, id: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      setActive(id)
    }
  }

  const lit = (id: string) => id === focus
  const linked = (a: string, b: string) => a === focus || b === focus

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.5fr) minmax(0, 1fr)', gap: 5, alignItems: 'start' }}>
      <Box sx={{ position: 'relative', border: `1px solid ${tokens.line}`, borderRadius: 3, bgcolor: tokens.surface, overflow: 'hidden' }}>
        <Box
          component="svg"
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          role="group"
          aria-label={tr('전문 영역 네트워크. 영역을 선택하면 세부 기술과 관련 프로젝트가 표시됩니다. 빈 곳을 끌어 이동하고, 오른쪽 아래 버튼으로 확대·축소합니다.', 'Expertise network. Select an area to see its skills and related projects. Drag empty space to pan and use the buttons at the bottom right to zoom.')}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          sx={{ width: '100%', height: 'auto', display: 'block', cursor: drag.current ? 'grabbing' : 'grab', touchAction: 'none', userSelect: 'none' }}
        >
          <defs>
            <pattern id="net-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="1" fill="rgba(0,0,0,0.08)" />
            </pattern>
          </defs>
          <rect width={W} height={H} fill="url(#net-grid)" />
          <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`} style={{ transition: drag.current ? 'none' : 'transform .25s ease' }}>
            {network.nodes.map((n) => {
              const [x, y] = pos.get(n.id)!
              return <line key={`c-${n.id}`} x1={CX} y1={CY} x2={x} y2={y} stroke={lit(n.id) ? tokens.navy : tokens.line} strokeWidth={lit(n.id) ? 1.4 : 1} />
            })}
            {network.links.map(([a, b]) => {
              const pa = pos.get(a)
              const pb = pos.get(b)
              if (!pa || !pb) return null
              const on = linked(a, b)
              return (
                <path
                  key={`${a}-${b}`}
                  d={`M${pa[0]},${pa[1]} Q${(pa[0] + pb[0]) / 2 + (CX - (pa[0] + pb[0]) / 2) * -0.18},${(pa[1] + pb[1]) / 2 + (CY - (pa[1] + pb[1]) / 2) * -0.18} ${pb[0]},${pb[1]}`}
                  fill="none"
                  stroke={on ? tokens.accent : tokens.lineStrong}
                  strokeWidth={on ? 1.6 : 1}
                  strokeDasharray={on ? undefined : '3 5'}
                  style={{ transition: 'stroke .25s' }}
                />
              )
            })}
            <g aria-hidden>
              <circle cx={CX} cy={CY} r={62} fill={tokens.navy} />
              <circle cx={CX} cy={CY} r={70} fill="none" stroke={tokens.indigo} strokeWidth={1} strokeDasharray="2 6" />
              <text x={CX} y={CY - 4} textAnchor="middle" fill={tokens.bg} fontSize={15} fontWeight={700} fontFamily={tokens.sans}>
                AX/DX
              </text>
              <text x={CX} y={CY + 15} textAnchor="middle" fill="rgba(255,255,255,0.75)" fontSize={11.5} fontFamily={tokens.mono}>
                {network.center.replace(/^AX\/DX\s*/, '') || 'Consultant'}
              </text>
            </g>
            {network.nodes.map((n) => {
              const [x, y] = pos.get(n.id)!
              const count = nodeSkills(n, skills).length
              const r = 34 + Math.min(count, 14)
              const sel = n.id === current.id
              return (
                <g
                  key={n.id}
                  className="net-node"
                  role="button"
                  tabIndex={0}
                  aria-pressed={sel}
                  aria-label={tr(`${n.ko} (${n.label}), 기술 ${count}개`, `${n.label}, ${count} skills`)}
                  onClick={() => setActive(n.id)}
                  onKeyDown={(e) => onKeyNode(e, n.id)}
                  onPointerEnter={() => setHover(n.id)}
                  onPointerLeave={() => setHover(null)}
                  onFocus={() => setHover(n.id)}
                  onBlur={() => setHover(null)}
                  style={{ cursor: 'pointer', outline: 'none' }}
                >
                  <circle cx={x} cy={y} r={r} fill={sel ? tokens.navy : tokens.bg} stroke={sel || lit(n.id) ? tokens.navy : tokens.lineStrong} strokeWidth={1.4} style={{ transition: 'fill .2s, stroke .2s' }} />
                  <text x={x} y={y - 2} textAnchor="middle" fontSize={14.5} fontWeight={700} fontFamily={tokens.sans} fill={sel ? tokens.bg : tokens.navy}>
                    {n.ko}
                  </text>
                  <text x={x} y={y + 16} textAnchor="middle" fontSize={11} fontFamily={tokens.mono} fill={sel ? 'rgba(255,255,255,0.7)' : tokens.muted}>
                    {count} skills
                  </text>
                </g>
              )
            })}
          </g>
        </Box>
        <Box sx={{ position: 'absolute', right: 10, bottom: 10, display: 'flex', gap: 0.5, bgcolor: tokens.surface, border: `1px solid ${tokens.line}`, borderRadius: 2, p: 0.25 }}>
          <Tooltip title={tr('확대 (Ctrl + 휠)', 'Zoom in (Ctrl + wheel)')}>
            <IconButton size="small" aria-label={tr('확대', 'Zoom in')} onClick={() => zoomAt(1.2)}>
              <AddRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title={tr('축소', 'Zoom out')}>
            <IconButton size="small" aria-label={tr('축소', 'Zoom out')} onClick={() => zoomAt(1 / 1.2)}>
              <RemoveRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title={tr('처음 위치', 'Reset view')}>
            <IconButton size="small" aria-label={tr('처음 위치로', 'Reset view')} onClick={() => setView({ k: 1, x: 0, y: 0 })}>
              <CenterFocusStrongOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
        <Typography className="mono" sx={{ position: 'absolute', left: 14, bottom: 12, fontSize: 11, color: tokens.muted }}>
          {Math.round(view.k * 100)}% · {tr('끌어서 이동', 'drag to pan')}
        </Typography>
        <Box component="style" dangerouslySetInnerHTML={{ __html: `.net-node:focus-visible circle{stroke:${tokens.accent};stroke-width:3}` }} />
      </Box>
      <Box aria-live="polite">
        <AnimatePresence mode="wait">
          <Detail node={current} {...props} />
        </AnimatePresence>
      </Box>
    </Box>
  )
}
