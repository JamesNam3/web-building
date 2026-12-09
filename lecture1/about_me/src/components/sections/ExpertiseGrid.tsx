import { tr } from '../../i18n'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import NorthEastRoundedIcon from '@mui/icons-material/NorthEastRounded'
import type { Domain, ExpertiseItem, ProjectItem } from '../../data/types'
import { tokens } from '../../theme'
import Reveal from '../common/Reveal'
import { DOMAIN_COLOR } from './domain'

interface Props {
  items: ExpertiseItem[]
  projects: ProjectItem[]
  domains: Domain[]
  onOpenProject?: (id: string) => void
}

/** 역량 카드: 점수 대신 "어디에 썼는지"(관련 프로젝트)로 근거를 보여 준다 */
export default function ExpertiseGrid({ items, projects, domains, onOpenProject }: Props) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' }, gap: 2, mt: 4 }}>
      {items.map((it, i) => {
        const related = it.projectIds.map((id) => projects.find((p) => p.id === id)).filter((p): p is ProjectItem => !!p)
        const domain = domains.find((d) => d.id === it.domain)
        return (
          <Reveal key={it.id} delay={Math.min(i * 0.04, 0.2)}>
            <Card
              component="article"
              sx={{
                height: '100%',
                p: { xs: 2.5, md: 3 },
                display: 'flex',
                flexDirection: 'column',
                transition: 'border-color .2s, transform .2s',
                '&:hover': { borderColor: tokens.lineStrong, transform: 'translateY(-2px)' },
              }}
            >
              <Typography className="mono" sx={{ fontSize: 11.5, color: tokens.muted, display: 'flex', alignItems: 'center', gap: 0.75, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                <Box component="span" sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: DOMAIN_COLOR[it.domain] }} />
                {domain?.ko ?? it.domain}
              </Typography>
              <Typography component="h4" sx={{ fontSize: 19, fontWeight: 700, letterSpacing: '-0.02em', mt: 1 }}>
                {it.title}
              </Typography>
              <Typography sx={{ fontSize: 15, color: tokens.ink2, mt: 0.75 }}>{it.summary}</Typography>
              <Box component="ul" sx={{ m: 0, mt: 2, pl: 2, display: 'grid', gap: 0.4, fontSize: 14.5, color: tokens.ink, '& li::marker': { color: tokens.lineStrong } }}>
                {it.skills.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </Box>
              {related.length > 0 && (
                <Box sx={{ mt: 'auto', pt: 2.5 }}>
                  <Typography sx={{ fontSize: 12, fontWeight: 700, color: tokens.muted, mb: 0.75, borderTop: `1px solid ${tokens.line}`, pt: 1.75 }}>
                    {tr('적용한 연구·개발', 'Applied in')}
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                    {related.map((p) => (
                      <ButtonBase
                        key={p.id}
                        onClick={() => onOpenProject?.(p.id)}
                        disabled={!onOpenProject}
                        aria-label={tr(`${p.title} 자세히 보기`, `View ${p.title} details`)}
                        sx={{
                          gap: 0.5,
                          px: 1,
                          py: 0.4,
                          borderRadius: 1.5,
                          fontSize: 13,
                          fontWeight: 600,
                          bgcolor: tokens.surfaceSunken,
                          color: tokens.ink,
                          '&:hover': { bgcolor: tokens.accentSoft },
                        }}
                      >
                        {p.title}
                        {onOpenProject && <NorthEastRoundedIcon sx={{ fontSize: 13 }} />}
                      </ButtonBase>
                    ))}
                  </Box>
                </Box>
              )}
            </Card>
          </Reveal>
        )
      })}
    </Box>
  )
}
