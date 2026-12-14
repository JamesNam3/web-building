import { tr } from '../../i18n'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import type { PrincipleItem } from '../../data/types'
import { tokens } from '../../theme'
import Reveal from '../common/Reveal'

/** 일하는 원칙 — 번호 + 원칙 + 의미 + 실제 적용 사례 */
export default function PrinciplesList({ items, compact = false, highlight }: { items: PrincipleItem[]; compact?: boolean; highlight?: string | null }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: { xs: 0, md: 0 }, mt: 4, borderTop: `1px solid ${tokens.line}` }}>
      {items.map((it, i) => (
        <Reveal key={it.id} delay={Math.min(i * 0.05, 0.2)}>
          <Box
            component="article"
            id={`principle-${it.id}`}
            sx={{
              scrollMarginTop: 140,
              transition: 'background-color .6s',
              bgcolor: highlight === it.id ? tokens.indigoSoft : 'transparent',
              borderRadius: highlight === it.id ? '12px' : 0,
              px: highlight === it.id ? { xs: 2, md: 3 } : undefined,
              height: '100%',
              py: { xs: 3, md: 3.5 },
              pr: { md: i % 2 === 0 ? 4 : 0 },
              pl: { md: i % 2 === 1 ? 4 : 0 },
              borderBottom: `1px solid ${tokens.line}`,
              borderLeft: { md: i % 2 === 1 ? `1px solid ${tokens.line}` : 'none' },
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5 }}>
              <Typography className="mono" sx={{ fontSize: 13, fontWeight: 600, color: '#fff', bgcolor: tokens.navy, px: 0.85, py: 0.15, borderRadius: '6px' }}>
                {String(i + 1).padStart(2, '0')}
              </Typography>
              <Typography className="mono" sx={{ fontSize: 12, color: tokens.muted, letterSpacing: '0.02em' }}>
                {it.english}
              </Typography>
            </Box>
            <Typography component="h4" sx={{ fontSize: { xs: 20, md: 22 }, fontWeight: 700, letterSpacing: '-0.025em', mt: 1.25, color: tokens.navy }}>
              {it.title}
            </Typography>
            <Typography sx={{ fontSize: 15.5, color: tokens.ink2, mt: 1 }}>{it.meaning}</Typography>
            {!compact && it.example && (
              <Box sx={{ mt: 2, p: 1.75, pl: 2, borderRadius: '10px', bgcolor: tokens.mist, borderLeft: `3px solid ${tokens.sage}` }}>
                <Typography sx={{ display: 'flex', alignItems: 'center', gap: 0.75, fontSize: 12, fontWeight: 700, color: tokens.sageInk }}>
                  <Box component="span" aria-hidden sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: tokens.sage }} />
                  {tr('실제 적용', 'In practice')}
                </Typography>
                <Typography sx={{ fontSize: 14.5, color: tokens.ink, mt: 0.25 }}>{it.example}</Typography>
              </Box>
            )}
          </Box>
        </Reveal>
      ))}
    </Box>
  )
}
