import { tr } from '../../i18n'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { AnimatePresence, motion } from 'motion/react'
import { useState, type KeyboardEvent } from 'react'
import type { Domain, DomainId, DomainLink } from '../../data/types'
import { tokens } from '../../theme'
import { DOMAIN_COLOR } from '../sections/domain'

const W = 600
const H = 400
/** 컨설팅을 가운데 두고 나머지 영역이 둘러싼다 — "모든 영역이 컨설팅에서 하나로 모인다" */
const POS: Partial<Record<DomainId, [number, number]>> = {
  economics: [300, 52],
  ai: [500, 140],
  software: [440, 340],
  education: [160, 340],
  business: [100, 140],
  consulting: [300, 205],
}

function position(d: Domain, i: number, n: number): [number, number] {
  const fixed = POS[d.id]
  if (fixed) return fixed
  const a = (i / n) * Math.PI * 2 - Math.PI / 2
  return [W / 2 + Math.cos(a) * 200, H / 2 + Math.sin(a) * 150]
}

/** 경영·경제·AI·소프트웨어·컨설팅·교육이 어떻게 이어지는지 보여 주는 네트워크. 노드를 고르면 관련 학력·경력·연구가 나온다 */
export default function DomainNetwork({ domains, links }: { domains: Domain[]; links: DomainLink[] }) {
  const [active, setActive] = useState<DomainId>(domains.find((d) => d.id === 'consulting')?.id ?? domains[0]?.id)
  const [hover, setHover] = useState<DomainId | null>(null)
  const focus = hover ?? active
  const pos = new Map(domains.map((d, i) => [d.id, position(d, i, domains.length)]))
  const current = domains.find((d) => d.id === active)
  const touches = (l: DomainLink) => l.from === focus || l.to === focus

  const onKey = (e: KeyboardEvent, id: DomainId) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      setActive(id)
    }
  }

  if (!domains.length) return null

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.35fr) minmax(0, 1fr)' }, gap: { xs: 3, md: 5 }, alignItems: 'center' }}>
      <Box
        component="svg"
        // 노드가 있는 범위만 잘라서 모바일에서도 글자가 덜 작아지게
        viewBox={`50 4 ${W - 100} ${H - 8}`}
        role="group"
        aria-label={tr('전문 영역 연결 구조. 영역을 선택하면 관련 학력, 경력, 연구 분야가 표시됩니다.', 'How my areas of expertise connect. Select an area to see related education, experience and research.')}
        sx={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
      >
        {links.map((l) => {
          const a = pos.get(l.from)
          const b = pos.get(l.to)
          if (!a || !b) return null
          const on = touches(l)
          // 선 가운데가 다른 노드에 가려지면 라벨을 도착 쪽으로 옮긴다
          const nodes = [...pos.values()]
          const at = (t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
          const t = [0.5, 0.72, 0.28].find((c) => {
            const [x, y] = at(c)
            return nodes.every((n) => n === a || n === b || Math.hypot(n[0] - x, n[1] - y) > 66)
          }) ?? 0.5
          const [mx, my] = at(t)
          return (
            <g key={`${l.from}-${l.to}`} aria-hidden>
              <line
                x1={a[0]}
                y1={a[1]}
                x2={b[0]}
                y2={b[1]}
                stroke={on ? tokens.navy : tokens.lineStrong}
                strokeWidth={on ? 1.6 : 1}
                strokeDasharray={on ? undefined : '3 5'}
                style={{ transition: 'stroke .25s, stroke-width .25s' }}
              />
              <text
                x={mx}
                y={my - 6}
                textAnchor="middle"
                fontSize={12.5}
                fontFamily={tokens.sans}
                fontWeight={600}
                fill={on ? tokens.navy : tokens.muted}
                style={{ transition: 'opacity .25s', opacity: on ? 1 : 0.55, paintOrder: 'stroke' }}
                stroke={tokens.bg}
                strokeWidth={5}
              >
                {l.label}
              </text>
            </g>
          )
        })}
        {domains.map((d) => {
          const [x, y] = pos.get(d.id)!
          const selected = d.id === active
          const lit = d.id === focus
          const hub = d.id === 'consulting'
          const r = hub ? 50 : 40
          return (
            <g
              key={d.id}
              role="button"
              tabIndex={0}
              aria-pressed={selected}
              aria-label={`${d.ko} (${d.label})`}
              onClick={() => setActive(d.id)}
              onKeyDown={(e) => onKey(e, d.id)}
              onPointerEnter={() => setHover(d.id)}
              onPointerLeave={() => setHover(null)}
              onFocus={() => setHover(d.id)}
              onBlur={() => setHover(null)}
              style={{ cursor: 'pointer', outline: 'none' }}
              className="domain-node"
            >
              <motion.circle
                cx={x}
                cy={y}
                r={r}
                initial={false}
                animate={{ scale: lit ? 1.06 : 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                style={{ transformOrigin: `${x}px ${y}px`, transformBox: 'view-box' }}
                fill={selected ? tokens.navy : tokens.surface}
                stroke={selected ? tokens.navy : lit ? tokens.navy : tokens.lineStrong}
                strokeWidth={1.4}
              />
              <circle cx={x} cy={y - r + 12} r={4} fill={DOMAIN_COLOR[d.id]} stroke={selected ? tokens.navy : 'none'} />
              <text x={x} y={y + 2} textAnchor="middle" fontSize={hub ? 17 : 15} fontWeight={700} fontFamily={tokens.sans} fill={selected ? tokens.bg : tokens.navy}>
                {d.ko.length > 5 ? d.ko.replace(' 개발', '') : d.ko}
              </text>
              <text x={x} y={y + 19} textAnchor="middle" fontSize={10.5} fontFamily={tokens.mono} fill={selected ? 'rgba(255,255,255,0.75)' : tokens.muted}>
                {d.label !== d.ko ? d.label : ''}
              </text>
            </g>
          )
        })}
      </Box>

      <Box aria-live="polite" sx={{ minHeight: { md: 320 } }}>
        <AnimatePresence mode="wait">
          {current && (
            <motion.div key={current.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
              <Typography className="mono" sx={{ fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: tokens.muted, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box component="span" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: DOMAIN_COLOR[current.id] }} />
                {current.label}
              </Typography>
              <Typography component="h3" sx={{ fontSize: { xs: 24, md: 28 }, fontWeight: 700, letterSpacing: '-0.025em', mt: 1 }}>
                {current.ko}
              </Typography>
              <Typography sx={{ color: tokens.ink2, mt: 1.25, fontSize: 16 }}>{current.description}</Typography>
              {[
                [tr('학력·경력·자격', 'Education, experience & credentials'), current.career],
                [tr('연구·관심 분야', 'Research & interests'), current.research],
              ].map(([title, list]) => (
                <Box key={title as string} sx={{ mt: 2.5 }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 700, color: tokens.muted, mb: 0.75 }}>{title as string}</Typography>
                  <Box component="ul" sx={{ m: 0, pl: 2.25, display: 'grid', gap: 0.5, fontSize: 15, color: tokens.ink, '& li::marker': { color: tokens.accent } }}>
                    {(list as string[]).map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </Box>
                </Box>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </Box>
      <Box
        component="style"
        // SVG 노드의 키보드 포커스 표시
        dangerouslySetInnerHTML={{ __html: `.domain-node:focus-visible circle:first-of-type{stroke:${tokens.accent};stroke-width:3}` }}
      />
    </Box>
  )
}
