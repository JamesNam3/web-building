import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { motion, useReducedMotion } from 'motion/react'
import type { GrowthItem } from '../../data/types'
import { tokens } from '../../theme'

/**
 * Short → Mid → Long Term 성장 단계 — 오른쪽으로 갈수록 한 칸씩 올라가는 계단.
 * 뒤의 선은 화면에 들어올 때 왼쪽 아래에서 오른쪽 위로 그려진다 (데스크톱만, 동작 줄이기면 바로 표시).
 */
export default function GrowthSteps({ items }: { items: GrowthItem[] }) {
  const reduce = useReducedMotion()
  const n = Math.max(items.length, 1)
  // 계단 높이 (데스크톱) — 마지막 단계가 가장 높다
  const STEP = 36
  return (
    <Box sx={{ position: 'relative', mt: 4, pt: { md: `${(n - 1) * STEP}px` } }}>
      {/* 올라가는 선 — 카드 윗변 중앙들을 잇는다 */}
      <Box aria-hidden sx={{ display: { xs: 'none', md: 'block' }, position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        {/* 열 사이 간격을 칸 안쪽 여백으로 두어 열 중심 = (i + 0.5) / n 이 정확히 맞는다 */}
        <svg width="100%" viewBox={`0 0 ${n * 100} ${Math.max(1, (n - 1) * STEP)}`} preserveAspectRatio="none" style={{ position: 'absolute', left: 0, top: 0, height: Math.max(1, (n - 1) * STEP), overflow: 'visible' }}>
          <motion.polyline
            points={items.map((_, i) => `${i * 100 + 50},${(n - 1 - i) * STEP}`).join(' ')}
            fill="none"
            stroke={tokens.indigo}
            strokeWidth={2}
            vectorEffect="non-scaling-stroke"
            initial={reduce ? false : { pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, margin: '0px 0px -15% 0px' }}
            transition={{ duration: 1.2, ease: tokens.ease }}
          />
        </svg>
      </Box>
      <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gridTemplateColumns: { xs: '1fr', md: `repeat(${n}, minmax(0, 1fr))` }, gap: { xs: 2, md: 0 }, alignItems: 'start', position: 'relative' }}>
        {items.map((it, i) => {
          const last = i === items.length - 1
          return (
            <motion.li
              key={it.id}
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -10% 0px' }}
              transition={{ duration: 0.55, delay: 0.15 + i * 0.18, ease: tokens.ease }}
              style={{ position: 'relative' }}
            >
              <Box sx={{ position: 'relative', mt: { md: `${-(i * STEP)}px` }, mx: { md: 1 } }}>
                {/* 선이 닿는 점 */}
                <Box aria-hidden sx={{ display: { xs: 'none', md: 'block' }, position: 'absolute', left: '50%', top: -6, width: 12, height: 12, ml: '-6px', borderRadius: '50%', bgcolor: last ? tokens.accent : tokens.indigo, border: `2px solid ${tokens.bg}`, boxShadow: `0 0 0 4px ${last ? tokens.accentSoft : tokens.indigoSoft}` }} />
                <Box
                  sx={{
                    p: { xs: 2.5, md: 3 },
                    borderRadius: '14px',
                    bgcolor: last ? tokens.navy : tokens.surface,
                    color: last ? '#fff' : tokens.navy,
                    border: `1px solid ${last ? tokens.navy : tokens.line}`,
                    minHeight: { md: 168 + i * STEP },
                    position: 'relative',
                    overflow: 'hidden',
                    ...(last && {
                      backgroundImage: 'radial-gradient(110% 120% at 100% 100%, rgba(91,91,214,0.45), transparent 60%)',
                    }),
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography className="mono" sx={{ fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: last ? 'rgba(255,255,255,0.75)' : tokens.muted }}>
                      {String(i + 1).padStart(2, '0')} · {it.stage}
                    </Typography>
                    <Box aria-hidden sx={{ flex: 1, height: '1px', bgcolor: last ? 'rgba(255,255,255,0.25)' : tokens.line }} />
                  </Box>
                  <Typography component="h4" sx={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.02em', mt: 2 }}>
                    {it.title}
                  </Typography>
                  <Typography sx={{ fontSize: 15, mt: 0.75, lineHeight: 1.65, color: last ? 'rgba(255,255,255,0.85)' : tokens.ink2 }}>{it.description}</Typography>
                </Box>
              </Box>
            </motion.li>
          )
        })}
      </Box>
    </Box>
  )
}
