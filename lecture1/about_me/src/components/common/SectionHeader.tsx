import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'
import { tokens } from '../../theme'

interface SectionHeaderProps {
  index?: number
  eyebrow: string
  title: string
  subtitle?: string
  action?: ReactNode
  /** h2 / h3 */
  level?: 2 | 3
  /** 왼쪽 작은 라벨 + 오른쪽 큰 제목의 2단 배치 (Home) */
  split?: boolean
}

/** "01 — EYEBROW" + 제목 + 보조 설명 */
export default function SectionHeader({ index, eyebrow, title, subtitle, action, level = 2, split }: SectionHeaderProps) {
  if (split) {
    return (
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '240px minmax(0, 1fr)' }, gap: { xs: 1.5, md: 4 }, mb: { xs: 4, md: 6 } }}>
        <Typography component="p" sx={{ fontSize: 13, fontWeight: 500, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'inherit', pt: { md: 1.5 } }}>
          {index !== undefined && (
            <Box component="span" className="mono" sx={{ opacity: 0.55, mr: 1 }}>
              {String(index).padStart(2, '0')}
            </Box>
          )}
          {eyebrow}
        </Typography>
        <Box sx={{ minWidth: 0 }}>
          <Typography component={level === 2 ? 'h2' : 'h3'} sx={{ fontSize: { xs: 32, sm: 40, md: 52 }, fontWeight: 600, letterSpacing: '-0.045em', lineHeight: 1.1, textWrap: 'balance' }}>
            {title}
          </Typography>
          {subtitle && <Typography sx={{ fontSize: { xs: 17, md: 20 }, lineHeight: 1.65, mt: 2, maxWidth: 760, opacity: 0.85 }}>{subtitle}</Typography>}
          {action && <Box sx={{ mt: 2.5 }}>{action}</Box>}
        </Box>
      </Box>
    )
  }
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', mb: { xs: 3, md: 4 } }}>
      <Box sx={{ maxWidth: 720, minWidth: 0 }}>
        <Typography
          className="mono"
          component="p"
          sx={{ fontSize: 12.5, fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', color: tokens.muted, mb: 1.25 }}
        >
          {index !== undefined && (
            <Box component="span" sx={{ color: tokens.ink, mr: 1 }}>
              {String(index).padStart(2, '0')}
            </Box>
          )}
          {index !== undefined && '— '}
          {eyebrow}
        </Typography>
        <Typography component={level === 2 ? 'h2' : 'h3'} variant={level === 2 ? 'h3' : 'h4'} sx={{ fontSize: level === 2 ? { xs: 28, md: 32 } : { xs: 22, md: 26 } }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" sx={{ color: tokens.muted, mt: 1.25 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      {action}
    </Box>
  )
}
