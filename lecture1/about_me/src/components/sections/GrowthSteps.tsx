import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import type { GrowthItem } from '../../data/types'
import { tokens } from '../../theme'
import Reveal from '../common/Reveal'

/** Short → Mid → Long Term 성장 단계 */
export default function GrowthSteps({ items }: { items: GrowthItem[] }) {
  return (
    <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0, mt: 4, display: 'grid', gridTemplateColumns: { xs: '1fr', md: `repeat(${Math.max(items.length, 1)}, minmax(0, 1fr))` }, gap: 2 }}>
      {items.map((it, i) => {
        const last = i === items.length - 1
        return (
          <Reveal key={it.id} as="li" delay={i * 0.06}>
            <Box
              sx={{
                height: '100%',
                p: { xs: 2.5, md: 3 },
                borderRadius: 2.5,
                bgcolor: last ? tokens.ink : tokens.surface,
                color: last ? tokens.bg : tokens.ink,
                border: `1px solid ${last ? tokens.ink : tokens.line}`,
                position: 'relative',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography className="mono" sx={{ fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', opacity: last ? 0.8 : 1, color: last ? tokens.bg : tokens.muted }}>
                  {String(i + 1).padStart(2, '0')} · {it.stage}
                </Typography>
                <Box aria-hidden sx={{ flex: 1, height: '1px', bgcolor: last ? 'rgba(255,255,255,0.25)' : tokens.line }} />
                <Box aria-hidden sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: last ? tokens.accent : tokens.sage }} />
              </Box>
              <Typography component="h4" sx={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.02em', mt: 2 }}>
                {it.title}
              </Typography>
              <Typography sx={{ fontSize: 15, mt: 0.75, color: last ? 'rgba(255,255,255,0.85)' : tokens.ink2 }}>{it.description}</Typography>
            </Box>
          </Reveal>
        )
      })}
    </Box>
  )
}
