import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import type { TimelineItem } from '../../data/types'
import { tokens } from '../../theme'
import Reveal from '../common/Reveal'
import { DOMAIN_COLOR } from './domain'

/** 경영 → 경제 → AI → 소프트웨어 → AX/DX 로 이어지는 세로 타임라인 */
export default function StoryTimeline({ items }: { items: TimelineItem[] }) {
  if (!items.length) return null
  return (
    <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0, position: 'relative', mt: 5 }}>
      {items.map((it, i) => {
        const last = i === items.length - 1
        return (
          <Reveal key={it.id} as="li" delay={Math.min(i * 0.04, 0.2)}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '28px minmax(0, 1fr)', md: '200px 28px minmax(0, 1fr)' }, columnGap: { xs: 1.5, md: 2.5 } }}>
              <Typography
                className="mono"
                sx={{ display: { xs: 'none', md: 'block' }, fontSize: 12.5, color: tokens.muted, textAlign: 'right', pt: 0.6, letterSpacing: '0.02em' }}
              >
                {it.label}
              </Typography>
              <Box sx={{ position: 'relative', display: 'flex', justifyContent: 'center' }} aria-hidden>
                <Box
                  sx={{
                    position: 'absolute',
                    top: 22,
                    bottom: -6,
                    width: '1px',
                    bgcolor: last ? 'transparent' : tokens.lineStrong,
                  }}
                />
                <Box
                  sx={{
                    mt: 0.9,
                    width: last ? 14 : 11,
                    height: last ? 14 : 11,
                    borderRadius: '50%',
                    bgcolor: last ? tokens.accent : tokens.bg,
                    border: `2px solid ${last ? tokens.accent : DOMAIN_COLOR[it.domain]}`,
                    position: 'relative',
                  }}
                />
              </Box>
              <Box sx={{ pb: last ? 0 : { xs: 3.5, md: 4.5 }, minWidth: 0 }}>
                <Typography className="mono" sx={{ display: { md: 'none' }, fontSize: 12, color: tokens.muted, mb: 0.25 }}>
                  {it.label}
                </Typography>
                <Typography component="h4" sx={{ fontSize: { xs: 18, md: 20 }, fontWeight: 700, letterSpacing: '-0.02em' }}>
                  {it.title}
                </Typography>
                <Typography sx={{ color: tokens.ink2, fontSize: 16, mt: 0.75, maxWidth: 640 }}>{it.description}</Typography>
                {it.tags.length > 0 && (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1.5 }}>
                    {it.tags.map((t) => (
                      <Chip key={t} label={t} size="small" variant="outlined" sx={{ fontFamily: tokens.mono, fontSize: 11.5, borderColor: tokens.line }} />
                    ))}
                  </Box>
                )}
              </Box>
            </Box>
          </Reveal>
        )
      })}
    </Box>
  )
}
