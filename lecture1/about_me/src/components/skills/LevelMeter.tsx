import { tr } from '../../i18n'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { useRef } from 'react'
import type { SkillSettings } from '../../data/types'
import { levelTier } from '../../lib/skills'
import { tokens } from '../../theme'
import CountUp from '../common/CountUp'

interface Props {
  level: number | null
  display: SkillSettings['levelDisplay']
  /** 막대 색 (기본: 세이지) */
  color?: string
  compact?: boolean
  /** 종합 역량이면 세부 기술 수 — 수치 대신 'Composite' 로 표시 */
  composite?: number
}

/** 얇은 숙련도 막대 + 카운트업 수치 + 수준. 미평가는 수치 없이 표시 */
export default function LevelMeter({ level, display, color = tokens.sage, compact = false, composite = 0 }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' }) // CountUp 과 같은 기준으로 동시에 시작
  const reduce = useReducedMotion()
  const tier = levelTier(level)
  const evaluated = level !== null
  const showPercent = evaluated && display !== 'level'
  const showTier = display !== 'percent' || !evaluated

  return (
    <Box ref={ref} sx={{ width: '100%' }}>
      <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 1, mb: 0.75 }}>
        {showTier ? (
          <Typography component="span" sx={{ fontSize: compact ? 12 : 12.5, fontWeight: 700, color: evaluated ? tokens.sageInk : tokens.muted, letterSpacing: '0.01em' }}>
            {level === null && composite > 0 ? tr(`Composite · 세부 기술 ${composite}개`, `Composite · ${composite} skills`) : tier}
          </Typography>
        ) : (
          <span />
        )}
        {showPercent && (
          <Typography component="span" className="mono" sx={{ fontSize: compact ? 13 : 14, fontWeight: 600, color: tokens.ink }}>
            <CountUp value={`${level}%`} duration={1.1} />
          </Typography>
        )}
      </Box>
      <Box
        role={evaluated ? 'meter' : undefined}
        aria-label={evaluated ? tr(`자기평가 숙련도 ${level}%, ${tier}`, `Self-assessed proficiency ${level}%, ${tier}`) : composite > 0 ? tr('종합 역량, 수치 없음', 'Composite skill, no score') : tr('숙련도 미평가', 'Not evaluated')}
        aria-valuenow={evaluated ? (level ?? 0) : undefined}
        aria-valuemin={evaluated ? 0 : undefined}
        aria-valuemax={evaluated ? 100 : undefined}
        sx={{
          position: 'relative',
          height: 3,
          borderRadius: 2,
          overflow: 'hidden',
          bgcolor: evaluated ? 'rgba(0,0,0,0.08)' : 'transparent',
          backgroundImage: evaluated ? 'none' : `repeating-linear-gradient(90deg, ${tokens.lineStrong} 0 4px, transparent 4px 8px)`,
        }}
      >
        {evaluated && (
          <motion.div
            initial={{ scaleX: reduce ? (level ?? 0) / 100 : 0 }}
            animate={{ scaleX: inView || reduce ? (level ?? 0) / 100 : 0 }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            style={{ position: 'absolute', inset: 0, background: color, transformOrigin: 'left center', borderRadius: 2 }}
          />
        )}
      </Box>
    </Box>
  )
}
