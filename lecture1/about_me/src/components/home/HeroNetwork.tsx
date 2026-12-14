import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Typography from '@mui/material/Typography'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react'
import { memo, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import type { Domain, DomainId, DomainLink, ProjectItem } from '../../data/types'
import { tr } from '../../i18n'
import { tokens } from '../../theme'
import { DOMAIN_COLOR } from '../sections/domain'

/**
 * Hero 의 "지능형 네트워크" — 경영·경제·AI·소프트웨어·컨설팅·교육 영역(About Me 의 domains 데이터)이
 * 3D 공간에서 서로 이어진다. 마우스·드래그에 따라 방향·깊이·조명이 바뀌고, 연결선 위로는
 * 실제 domainLinks 를 따라 데이터 점이 흐른다. 노드를 고르면 그 영역의 경력·연구·실제 프로젝트가 열린다.
 *
 * 성능: React 는 선택 상태만 다루고, 매 프레임 좌표는 SVG 속성을 직접 바꾼다.
 * 화면 밖·탭 숨김·편집 모드·동작 줄이기에서는 멈춘 한 장면만 그린다.
 */

type V3 = [number, number, number]
const R = 185 // 바깥 노드 궤도 반지름
const FOCAL = 520

/** 컨설팅이 중심(모든 영역이 모이는 곳), 나머지는 기울어진 고리 위에 */
function layout(domains: Domain[]): Map<DomainId, V3> {
  const hub = domains.find((d) => d.id === 'consulting') ?? domains[0]
  const ring = domains.filter((d) => d !== hub)
  const m = new Map<DomainId, V3>()
  if (hub) m.set(hub.id, [0, 0, 0])
  ring.forEach((d, i) => {
    const a = (i / ring.length) * Math.PI * 2 - Math.PI / 2
    m.set(d.id, [Math.cos(a) * R, Math.sin(a * 2) * 24 + (i % 2 ? 14 : -14), Math.sin(a) * R])
  })
  return m
}

/** 각 영역의 연구·관심 항목을 그 영역 둘레의 작은 위성 점으로 */
function satellites(domains: Domain[], pos: Map<DomainId, V3>) {
  const out: { id: string; domain: DomainId; label: string; p: V3 }[] = []
  domains.forEach((d) => {
    const c = pos.get(d.id)
    if (!c) return
    const n = Math.min(d.research.length, 4)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + d.id.length
      const rr = d.id === 'consulting' ? 62 : 46
      out.push({ id: `${d.id}-${i}`, domain: d.id, label: d.research[i], p: [c[0] + Math.cos(a) * rr, c[1] + Math.sin(a * 1.7) * 22, c[2] + Math.sin(a) * rr] })
    }
  })
  return out
}

function rotate([x, y, z]: V3, ry: number, rx: number): V3 {
  const cy = Math.cos(ry), sy = Math.sin(ry)
  const x1 = x * cy + z * sy
  const z1 = -x * sy + z * cy
  const cx = Math.cos(rx), sx = Math.sin(rx)
  return [x1, y * cx - z1 * sx, y * sx + z1 * cx]
}
const project = ([x, y, z]: V3) => {
  const s = FOCAL / (FOCAL + z)
  return { x: x * s, y: y * s, s }
}

interface Props {
  domains: Domain[]
  links: DomainLink[]
  projects: ProjectItem[]
  onOpenProject: (id: string) => void
  /** 바깥(헤드라인 키워드 등)에서 강조할 영역 */
  highlight?: DomainId | null
  /** 편집 모드 — 움직임을 멈춘다 */
  still?: boolean
}

export default memo(function HeroNetwork({ domains, links, projects, onOpenProject, highlight = null, still = false }: Props) {
  const reduce = useReducedMotion()
  const wrapRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const inView = useInView(wrapRef, { margin: '80px' })
  const [active, setActive] = useState<DomainId | null>(null)
  const [hover, setHover] = useState<DomainId | null>(null)
  const focus = hover ?? highlight ?? active

  const pos = useMemo(() => layout(domains), [domains])
  const sats = useMemo(() => satellites(domains, pos), [domains, pos])
  const validLinks = useMemo(() => links.filter((l) => pos.has(l.from) && pos.has(l.to)), [links, pos])
  const current = domains.find((d) => d.id === active) ?? null
  const related = current ? projects.filter((p) => p.domains.includes(current.id)) : []

  // 회전·마우스 상태 (렌더 없이 ref 로)
  const st = useRef({ ry: 0.5, rx: -0.62, try: 0.5, trx: -0.62, auto: 0, drag: null as null | { x: number; y: number; ry: number; rx: number }, lx: 0.3, ly: 0.25, t: 0 })
  const focusRef = useRef<DomainId | null>(null)
  focusRef.current = focus

  const animate = !reduce && !still

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const nodeEls = new Map<string, SVGGElement>()
    svg.querySelectorAll<SVGGElement>('[data-node]').forEach((el) => nodeEls.set(el.dataset.node!, el))
    const satEls = [...svg.querySelectorAll<SVGCircleElement>('[data-sat]')]
    const linkEls = [...svg.querySelectorAll<SVGLineElement>('[data-link]')]
    const pulseEls = [...svg.querySelectorAll<SVGCircleElement>('[data-pulse]')]
    const grads = [...svg.querySelectorAll<SVGRadialGradientElement>('radialGradient[data-light]')]
    const layer = svg.querySelector<SVGGElement>('[data-layer="nodes"]')

    let raf = 0
    let frame = 0
    const draw = (dt: number) => {
      const s = st.current
      // 노드에 올라가 있거나 하나를 고른 동안에는 자동 회전을 멈춰 누르기 쉽게 한다
      if (animate && !s.drag && !focusRef.current) s.auto += dt * 0.00012
      s.ry += (s.try + s.auto - s.ry) * (animate ? 0.08 : 1)
      s.rx += (s.trx - s.rx) * (animate ? 0.08 : 1)
      s.t += dt
      const f = focusRef.current
      const proj = new Map<string, { x: number; y: number; s: number; z: number }>()
      for (const [id, p] of pos) {
        const r = rotate(p, s.ry, s.rx)
        proj.set(id, { ...project(r), z: r[2] })
      }
      // 노드
      const order: [string, number][] = []
      for (const [id, el] of nodeEls) {
        const q = proj.get(id)!
        const on = f === id
        const dim = f && !on && !validLinks.some((l) => (l.from === f && l.to === id) || (l.to === f && l.from === id))
        el.setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) scale(${(q.s * (on ? 1.18 : 1)).toFixed(3)})`)
        el.style.opacity = String(dim ? 0.32 : Math.min(1, 0.55 + q.s * 0.45))
        order.push([id, q.z])
      }
      // 깊이 순서 (가까운 노드가 위) — 몇 프레임마다
      if (layer && frame % 6 === 0) {
        order.sort((a, b) => b[1] - a[1]).forEach(([id]) => layer.appendChild(nodeEls.get(id)!))
      }
      // 위성
      satEls.forEach((el, i) => {
        const sat = sats[i]
        const r = rotate(sat.p, s.ry, s.rx)
        const q = project(r)
        el.setAttribute('cx', q.x.toFixed(1))
        el.setAttribute('cy', q.y.toFixed(1))
        el.setAttribute('r', (2.4 * q.s).toFixed(2))
        el.style.opacity = String(f && f !== sat.domain ? 0.12 : 0.35 + q.s * 0.35)
      })
      // 연결선 + 흐르는 데이터 점
      linkEls.forEach((el, i) => {
        const l = validLinks[i]
        const a = proj.get(l.from)!, b = proj.get(l.to)!
        el.setAttribute('x1', a.x.toFixed(1)); el.setAttribute('y1', a.y.toFixed(1))
        el.setAttribute('x2', b.x.toFixed(1)); el.setAttribute('y2', b.y.toFixed(1))
        const hot = f && (l.from === f || l.to === f)
        el.style.opacity = String(f ? (hot ? 0.9 : 0.12) : 0.42)
        el.style.strokeWidth = hot ? '1.8' : '1.1'
        const pe = pulseEls[i]
        if (pe) {
          const k = ((s.t * 0.00022 + i * 0.37) % 1 + 1) % 1
          pe.setAttribute('cx', (a.x + (b.x - a.x) * k).toFixed(1))
          pe.setAttribute('cy', (a.y + (b.y - a.y) * k).toFixed(1))
          pe.style.opacity = animate ? String(f ? (hot ? 1 : 0) : 0.85) : '0'
        }
      })
      // 조명 — 마우스 쪽에서 빛이 오는 것처럼 하이라이트 위치를 옮긴다
      const fx = (0.5 - s.lx * 0.3).toFixed(3), fy = (0.5 - s.ly * 0.3).toFixed(3)
      grads.forEach((g) => { g.setAttribute('fx', fx); g.setAttribute('fy', fy) })
      frame++
    }

    if (!animate || !inView) {
      draw(16)
      return
    }
    let last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min(48, now - last)
      last = now
      if (!document.hidden) draw(dt)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
    // 멈춘 상태에서는 강조가 바뀔 때마다 한 장면을 다시 그린다
  }, [animate, inView, pos, sats, validLinks, animate && inView ? null : focus])

  const onPointerMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (!animate) return
    const r = e.currentTarget.getBoundingClientRect()
    const nx = (e.clientX - r.left) / r.width - 0.5
    const ny = (e.clientY - r.top) / r.height - 0.5
    const s = st.current
    s.lx = nx; s.ly = ny
    if (s.drag) {
      s.try = s.drag.ry + (e.clientX - s.drag.x) * 0.008
      s.trx = Math.max(-1.1, Math.min(-0.2, s.drag.rx + (e.clientY - s.drag.y) * 0.006))
    } else if (e.pointerType === 'mouse') {
      s.try = 0.5 + nx * 0.9
      s.trx = -0.62 + ny * 0.4
    }
  }
  const onPointerDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (!animate || (e.target as Element).closest('[data-node]')) return
    const s = st.current
    s.drag = { x: e.clientX, y: e.clientY, ry: s.try, rx: s.trx }
  }
  const endDrag = () => {
    st.current.drag = null
  }

  const onNodeKey = (e: KeyboardEvent, id: DomainId) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      setActive((a) => (a === id ? null : id))
    }
  }

  if (!domains.length) return null

  return (
    <Box ref={wrapRef} sx={{ position: 'relative' }}>
      <Box
        onPointerMove={onPointerMove}
        onPointerDown={onPointerDown}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onPointerCancel={endDrag}
        data-cursor={tr('드래그 · 노드 클릭', 'Drag · click a node')}
        sx={{
          position: 'relative',
          // 세로 스크롤은 브라우저에 맡기고, 가로 드래그만 회전에 쓴다
          touchAction: 'pan-y',
          userSelect: 'none',
          aspectRatio: { xs: '1 / 0.86', md: '1 / 0.92' },
          borderRadius: 4,
          overflow: 'hidden',
          background: `radial-gradient(120% 90% at 30% 20%, #FFFFFF 0%, ${tokens.mist} 45%, #E4E8F3 100%)`,
          border: `1px solid ${tokens.line}`,
          boxShadow: '0 30px 80px -40px rgba(15,26,58,0.35), inset 0 1px 0 rgba(255,255,255,0.8)',
          // 옅은 점 격자 — 데이터 공간
          '&::before': {
            content: '""',
            position: 'absolute',
            inset: 0,
            backgroundImage: 'radial-gradient(rgba(15,26,58,0.13) 1px, transparent 1px)',
            backgroundSize: '22px 22px',
            maskImage: 'radial-gradient(70% 70% at 50% 50%, #000 30%, transparent 100%)',
            pointerEvents: 'none',
          },
        }}
      >
        <Box
          component="svg"
          ref={svgRef}
          viewBox="-270 -230 540 460"
          role="group"
          aria-label={tr('전문 영역 네트워크. 영역을 선택하면 관련 경력, 연구, 프로젝트가 표시됩니다.', 'Network of my areas of expertise. Select an area to see related experience, research and projects.')}
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}
        >
          <defs>
            {domains.map((d) => (
              <radialGradient key={d.id} id={`hn-g-${d.id}`} data-light cx="0.5" cy="0.5" r="0.62" fx="0.35" fy="0.35">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                <stop offset="38%" stopColor={DOMAIN_COLOR[d.id]} stopOpacity="0.92" />
                <stop offset="100%" stopColor={DOMAIN_COLOR[d.id]} />
              </radialGradient>
            ))}
            <filter id="hn-shadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#0F1A3A" floodOpacity="0.22" />
            </filter>
          </defs>
          {validLinks.map((l) => (
            <line key={`${l.from}-${l.to}`} data-link stroke={tokens.navy} strokeLinecap="round" style={{ transition: 'opacity .3s' }} />
          ))}
          {validLinks.map((l) => (
            <circle key={`p-${l.from}-${l.to}`} data-pulse r={2.6} fill={tokens.accent} />
          ))}
          {sats.map((s) => (
            <circle key={s.id} data-sat fill={DOMAIN_COLOR[s.domain]}>
              <title>{s.label}</title>
            </circle>
          ))}
          <g data-layer="nodes">
            {domains.map((d) => {
              const on = active === d.id
              const hub = d.id === 'consulting'
              const r = hub ? 34 : 25
              return (
                <g
                  key={d.id}
                  data-node={d.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={on}
                  aria-label={`${d.ko} ${d.label}`}
                  onClick={() => setActive((a) => (a === d.id ? null : d.id))}
                  onKeyDown={(e) => onNodeKey(e, d.id)}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(d.id)}
                  onPointerLeave={() => setHover(null)}
                  onFocus={() => setHover(d.id)}
                  onBlur={() => setHover(null)}
                  style={{ cursor: 'pointer', outline: 'none', transition: 'opacity .3s' }}
                >
                  {/* 넉넉한 클릭 영역 */}
                  {/* 보이지 않는 넓은 누름 영역 — 작은 화면에서도 손가락으로 누르기 쉽게 */}
                  <circle r={r + 22} fill="transparent" />
                  {on && <circle r={r + 9} fill="none" stroke={tokens.accent} strokeWidth={2} strokeDasharray="3 5" />}
                  <circle r={r} fill={`url(#hn-g-${d.id})`} filter="url(#hn-shadow)" />
                  {/* 원 안에 글자를 넣으면 멀리 있는(작아진) 노드에서 넘치므로, 이름은 원 아래 한 줄로만 */}
                  <text
                    y={r + 18}
                    textAnchor="middle"
                    paintOrder="stroke"
                    stroke="rgba(255,255,255,0.85)"
                    strokeWidth={4}
                    strokeLinejoin="round"
                    style={{ fontSize: hub ? 15 : 13.5, fontWeight: 700, fill: tokens.navy, letterSpacing: '-0.01em', pointerEvents: 'none' }}
                  >
                    {tr(d.ko, d.label)}
                  </text>
                </g>
              )
            })}
          </g>
        </Box>
        {/* 안내 */}
        <Box sx={{ position: 'absolute', left: 14, top: 12, display: 'flex', alignItems: 'center', gap: 0.75, fontSize: 11.5, fontFamily: tokens.mono, color: tokens.muted, pointerEvents: 'none' }}>
          <Box component="span" sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: tokens.accent, boxShadow: `0 0 0 4px ${tokens.accentSoft}` }} />
          {tr('전문 영역 네트워크 · 노드를 눌러 보세요', 'Expertise network · tap a node')}
        </Box>
      </Box>

      {/* 선택한 영역 */}
      <AnimatePresence mode="wait" initial={false}>
        {current ? (
          <motion.div
            key={current.id}
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.28, ease: tokens.ease }}
          >
            <Box role="region" aria-live="polite" aria-label={`${current.ko} ${current.label}`} sx={{ mt: 1.5, p: { xs: 2, md: 2.5 }, borderRadius: 3, bgcolor: tokens.navy, color: '#fff', textAlign: 'left' }} data-theme="dark">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box component="span" sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: DOMAIN_COLOR[current.id], boxShadow: '0 0 0 3px rgba(255,255,255,0.15)' }} />
                <Typography sx={{ fontWeight: 700, fontSize: 16 }}>
                  {current.ko} <Box component="span" sx={{ opacity: 0.6, fontWeight: 500 }}>· {current.label}</Box>
                </Typography>
                <ButtonBase onClick={() => setActive(null)} aria-label={tr('닫기', 'Close')} sx={{ ml: 'auto', width: 30, height: 30, '@media (pointer: coarse)': { width: 44, height: 44 }, borderRadius: 1.5, color: 'rgba(255,255,255,0.7)', '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}>
                  ✕
                </ButtonBase>
              </Box>
              <Typography sx={{ fontSize: 14.5, opacity: 0.85, mt: 0.75, lineHeight: 1.6 }}>{current.description}</Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5, mt: 1.5 }}>
                <Box>
                  <Typography className="mono" sx={{ fontSize: 11, opacity: 0.55, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{tr('경력 · 자격', 'Experience')}</Typography>
                  <Box component="ul" sx={{ m: 0, mt: 0.5, pl: 2, fontSize: 13.5, lineHeight: 1.6, opacity: 0.92 }}>
                    {current.career.slice(0, 3).map((c) => <li key={c}>{c}</li>)}
                  </Box>
                </Box>
                <Box>
                  <Typography className="mono" sx={{ fontSize: 11, opacity: 0.55, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{tr('연구 · 관심', 'Research')}</Typography>
                  <Box component="ul" sx={{ m: 0, mt: 0.5, pl: 2, fontSize: 13.5, lineHeight: 1.6, opacity: 0.92 }}>
                    {current.research.slice(0, 3).map((c) => <li key={c}>{c}</li>)}
                  </Box>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1.75 }}>
                {related.map((p) => (
                  <ButtonBase key={p.id} onClick={() => onOpenProject(p.id)} sx={{ px: 1.25, minHeight: 32, '@media (pointer: coarse)': { minHeight: 44 }, borderRadius: 1.5, bgcolor: '#fff', color: tokens.navy, fontSize: 13, fontWeight: 600, gap: 0.5, '&:hover': { bgcolor: tokens.mist } }}>
                    {p.title} <span aria-hidden>↗</span>
                  </ButtonBase>
                ))}
                <ButtonBase component={RouterLink} to="/about?focus=domains" sx={{ px: 1.25, minHeight: 32, '@media (pointer: coarse)': { minHeight: 44 }, borderRadius: 1.5, border: '1px solid rgba(255,255,255,0.3)', color: '#fff', fontSize: 13, fontWeight: 600 }}>
                  {tr('About Me에서 자세히', 'More on About Me')} →
                </ButtonBase>
              </Box>
            </Box>
          </motion.div>
        ) : (
          <motion.div key="legend" initial={false} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Box component="ul" aria-label={tr('전문 영역', 'Areas of expertise')} sx={{ listStyle: 'none', m: 0, p: 0, mt: 1.5, display: 'flex', flexWrap: 'wrap', gap: 0.75, '@media (pointer: coarse)': { gap: 1 } }}>
              {domains.map((d) => (
                <li key={d.id}>
                  <ButtonBase
                    onClick={() => setActive(d.id)}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(d.id)}
                    onPointerLeave={() => setHover(null)}
                    sx={{ gap: 0.75, px: 1.25, minHeight: 34, '@media (pointer: coarse)': { minHeight: 44, px: 1.5 }, borderRadius: 1.5, border: `1px solid ${tokens.line}`, bgcolor: '#fff', fontSize: 13, fontWeight: 600, color: tokens.ink2, transition: 'border-color .2s', '&:hover': { borderColor: tokens.navy } }}
                  >
                    <Box component="span" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: DOMAIN_COLOR[d.id] }} />
                    {d.ko}
                  </ButtonBase>
                </li>
              ))}
            </Box>
          </motion.div>
        )}
      </AnimatePresence>
    </Box>
  )
})
