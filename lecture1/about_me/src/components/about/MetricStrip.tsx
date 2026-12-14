import Box from '@mui/material/Box'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import type { Metric } from '../../data/types'
import { motion, useReducedMotion } from 'motion/react'
import { tokens } from '../../theme'
import CountUp from '../common/CountUp'

/** 대표 지표 — 숫자 카운트업 + 측정 기준 Tooltip */
export default function MetricStrip({ metrics, dense = false }: { metrics: Metric[]; dense?: boolean }) {
  const reduce = useReducedMotion()
  if (!metrics.length) return null
  return (
    <Box
      component="dl"
      sx={{
        m: 0,
        display: 'grid',
        gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: `repeat(${Math.min(metrics.length, 4)}, minmax(0, 1fr))` },
        borderTop: `1px solid ${tokens.line}`,
        borderBottom: `1px solid ${tokens.line}`,
      }}
    >
      {metrics.map((m, i) => (
        <Tooltip key={m.id} title={m.note} placement="top">
          <Box
            tabIndex={0}
            aria-label={`${m.label} ${m.value}. ${m.note}`}
            sx={{
              position: 'relative',
              p: dense ? { xs: 2, md: 2.5 } : { xs: 2.25, md: 3 },
              cursor: 'help',
              outlineOffset: -2,
              borderLeft: { xs: i % 2 ? `1px solid ${tokens.line}` : 'none', md: i ? `1px solid ${tokens.line}` : 'none' },
              borderTop: { xs: i >= 2 ? `1px solid ${tokens.line}` : 'none', md: 'none' },
              transition: 'background-color .2s',
              '&:hover, &:focus-visible': { bgcolor: tokens.navySoft },
              '&:hover .metric-info, &:focus-visible .metric-info': { color: tokens.navy },
            }}
          >
            {/* 위쪽 인디고 막대 — 보일 때 숫자와 함께 차오른다 */}
            <motion.span
              aria-hidden
              style={{ position: 'absolute', left: 0, right: 0, top: -1, height: 2, background: tokens.indigo, transformOrigin: 'left center' }}
              initial={reduce ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, margin: '0px 0px -10% 0px' }}
              transition={{ duration: 1.2, delay: i * 0.12, ease: tokens.ease }}
            />
            <Box component="dt" sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: tokens.muted, fontSize: 13.5, fontWeight: 600 }}>
              {m.label}
              <InfoOutlinedIcon className="metric-info" sx={{ fontSize: 15, color: tokens.lineStrong, transition: 'color .2s' }} />
            </Box>
            <Box component="dd" sx={{ m: 0 }}>
              <Typography
                component="span"
                className="mono"
                sx={{ display: 'block', fontSize: dense ? { xs: 32, md: 40 } : { xs: 36, md: 48 }, fontWeight: 600, color: tokens.navy, lineHeight: 1.1, mt: 1, letterSpacing: '-0.03em' }}
              >
                <CountUp value={m.value} delay={i * 0.12} />
              </Typography>
              {m.caption && (
                <Typography component="span" className="mono" sx={{ display: 'block', fontSize: 12, color: tokens.sageInk, mt: 0.75 }}>
                  {m.caption}
                </Typography>
              )}
            </Box>
          </Box>
        </Tooltip>
      ))}
    </Box>
  )
}
