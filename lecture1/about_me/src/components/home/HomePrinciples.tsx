import { tr } from '../../i18n'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Typography from '@mui/material/Typography'
import NorthEastRoundedIcon from '@mui/icons-material/NorthEastRounded'
import { memo } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import type { PrincipleItem } from '../../data/types'
import { splitSentences } from '../../lib/portfolio'
import { tokens } from '../../theme'
import Reveal from '../common/Reveal'

/** 일하는 원칙 — 짧게. 누르면 About Me 의 해당 원칙(실제 적용 사례)으로 */
export default memo(function HomePrinciples({ sectionId, items }: { sectionId: string; items: PrincipleItem[] }) {
  return (
    <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' }, gap: 1.5 }}>
      {items.map((it, i) => (
        <Reveal key={it.id} as="li" delay={Math.min(i * 0.05, 0.2)}>
          <ButtonBase
            component={RouterLink}
            to={`/about?section=${encodeURIComponent(sectionId)}&item=${encodeURIComponent(it.id)}`}
            aria-label={tr(`${it.english} — 적용 사례 보기`, `${it.english} — see it in practice`)}
            sx={{
              width: '100%',
              height: '100%',
              flexDirection: 'column',
              alignItems: 'flex-start',
              justifyContent: 'flex-start',
              textAlign: 'left',
              p: 2.5,
              borderRadius: '14px',
              border: `1px solid ${tokens.line}`,
              bgcolor: tokens.surface,
              transition: 'border-color .2s, transform .25s, box-shadow .25s',
              '&:hover': { borderColor: tokens.navy, transform: 'translateY(-3px)', boxShadow: '0 14px 30px -20px rgba(15,26,58,0.45)' },
              '&:hover .pr-go': { opacity: 1, transform: 'translate(0,0)' },
              '&.Mui-focusVisible': { outline: `2px solid ${tokens.navy}`, outlineOffset: 2 },
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
              <Typography className="mono" sx={{ fontSize: 12.5, fontWeight: 600, color: '#fff', bgcolor: tokens.navy, px: 0.85, py: 0.15, borderRadius: '6px' }}>
                {String(i + 1).padStart(2, '0')}
              </Typography>
              <NorthEastRoundedIcon className="pr-go" sx={{ fontSize: 17, opacity: 0.35, transform: 'translate(-3px, 3px)', transition: 'opacity .2s, transform .2s' }} />
            </Box>
            <Typography component="h3" sx={{ fontSize: 17, fontWeight: 700, letterSpacing: '-0.015em', lineHeight: 1.3, mt: 1.75, color: tokens.navy }}>
              {it.english}
            </Typography>
            <Typography sx={{ fontSize: 13, color: tokens.muted, mt: 0.25 }}>{it.title}</Typography>
            <Typography sx={{ fontSize: 14, color: tokens.ink2, mt: 1.25, lineHeight: 1.65 }}>{splitSentences(it.meaning)[0] ?? it.meaning}</Typography>
          </ButtonBase>
        </Reveal>
      ))}
    </Box>
  )
})
