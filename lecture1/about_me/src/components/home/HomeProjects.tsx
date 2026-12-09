import { tr } from '../../i18n'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import ButtonBase from '@mui/material/ButtonBase'
import NorthEastRoundedIcon from '@mui/icons-material/NorthEastRounded'
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined'
import ZoomInRoundedIcon from '@mui/icons-material/ZoomInRounded'
import { memo } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import type { ProjectItem, Skill } from '../../data/types'
import { tokens } from '../../theme'
import Reveal from '../common/Reveal'
import { StatusChip } from '../sections/Projects'
import Magnetic from '../fx/Magnetic'

/** 화면 이미지가 아직 없을 때의 띠 — 실제 화면처럼 보이지 않도록 기술 스택만 담은 얇은 표지 */
function TypeCover({ project, index }: { project: ProjectItem; index: number }) {
  return (
    <Box
      aria-hidden
      sx={{
        height: { xs: 120, md: 160 },
        borderRadius: 3,
        px: 2,
        display: 'flex',
        justifyContent: 'space-between',
        gap: 2,
        alignItems: 'flex-end',
        pb: 2,
        bgcolor: '#08080A',
        color: '#fff',
        backgroundImage:
          'linear-gradient(90deg, rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(180deg, transparent 10%, rgba(70,70,140,0.55) 100%)',
        backgroundSize: '56px 100%, 100% 100%',
        overflow: 'hidden',
      }}
    >
      <Typography className="mono" sx={{ fontSize: 36, fontWeight: 500, color: '#fff', lineHeight: 1 }}>
        {String(index + 1).padStart(2, '0')}
      </Typography>
      <Typography className="mono" sx={{ fontSize: 11.5, opacity: 0.7, textAlign: 'right' }}>
        {project.techStack.slice(0, 3).join(' · ')}
      </Typography>
    </Box>
  )
}

interface Props {
  projects: ProjectItem[]
  skillsOf: (projectId: string) => Skill[]
  total: number
  onOpen: (id: string) => void
  onOpenImages: (id: string) => void
}

export default memo(function HomeProjects({ projects, skillsOf, total, onOpen, onOpenImages }: Props) {
  return (
    <Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: { xs: 2, md: 3 } }}>
        {projects.map((p, i) => {
          const cover = p.images[0]
          const skills = skillsOf(p.id).slice(0, 4)
          return (
            <Reveal key={p.id} delay={Math.min(i * 0.05, 0.2)}>
              <Card component="article" aria-labelledby={`hp-${p.id}`} sx={{ height: '100%', p: { xs: 2, md: 2.5 }, display: 'flex', flexDirection: 'column', bgcolor: tokens.darkSurface, color: '#fff', border: '1px solid rgba(255,255,255,0.08)', borderRadius: { xs: 4, md: 5 }, transition: 'border-color .25s, transform .35s cubic-bezier(.22,1,.36,1)', '&:hover': { borderColor: 'rgba(255,255,255,0.22)', transform: 'translateY(-4px)' } }}>
                {cover ? (
                  <Box
                    component="button"
                    type="button"
                    onClick={() => onOpenImages(p.id)}
                    aria-label={tr(`${p.title} 화면 ${p.images.length}장 크게 보기`, `View ${p.images.length} ${p.title} screens`)}
                    data-cursor={tr('확대', 'Zoom')}
                    sx={{ position: 'relative', p: 0, border: 0, borderRadius: 3, overflow: 'hidden', cursor: 'zoom-in', bgcolor: tokens.surfaceSunken, '&:hover img': { transform: 'scale(1.04)' } }}
                  >
                    <Box component="img" src={cover.src} alt="" loading="lazy" decoding="async" sx={{ display: 'block', width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', transition: 'transform .6s cubic-bezier(.22,1,.36,1)' }} />
                    <Box sx={{ position: 'absolute', right: 8, bottom: 8, display: 'inline-flex', alignItems: 'center', gap: 0.5, px: 1, py: 0.4, borderRadius: 1, bgcolor: 'rgba(0,0,0,0.78)', color: '#fff', fontSize: 12, fontFamily: tokens.mono }}>
                      <ZoomInRoundedIcon sx={{ fontSize: 15 }} /> {p.images.length}
                    </Box>
                  </Box>
                ) : (
                  <TypeCover project={p} index={i} />
                )}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mt: 2 }}>
                  <StatusChip status={p.status} />
                  {!cover && (
                    <Typography sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontSize: 12, color: 'rgba(255,255,255,0.62)' }}>
                      <ImageOutlinedIcon sx={{ fontSize: 15 }} /> {tr('화면 이미지 준비 중', 'Screenshots coming soon')}
                    </Typography>
                  )}
                </Box>
                <Typography id={`hp-${p.id}`} component="h3" sx={{ fontSize: { xs: 24, md: 30 }, fontWeight: 500, letterSpacing: '-0.035em', lineHeight: 1.15, mt: 1.5 }}>
                  {p.title}
                </Typography>
                <Typography sx={{ fontSize: 14, color: 'rgba(255,255,255,0.62)', mt: 0.5 }}>
                  {p.subtitle}
                </Typography>
                <Typography sx={{ fontSize: 16, color: 'rgba(255,255,255,0.88)', mt: 1.5, lineHeight: 1.65 }}>{p.summary}</Typography>
                <Box component="ul" aria-label={tr('핵심 기능', 'Key features')} sx={{ m: 0, mt: 1.5, pl: 2.25, display: 'grid', gap: 0.4, fontSize: 14, color: 'rgba(255,255,255,0.62)', '& li::marker': { color: tokens.accent } }}>
                  {p.features.slice(0, 3).map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </Box>
                {skills.length > 0 && (
                  <Typography sx={{ fontSize: 12.5, color: 'rgba(255,255,255,0.62)', mt: 1.75 }}>
                    {tr('관련 역량', 'Related skills')} · <Box component="span" sx={{ color: 'rgba(255,255,255,0.88)', fontWeight: 600 }}>{skills.map((s) => s.name).join(', ')}</Box>
                  </Typography>
                )}
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1.5 }}>
                  {p.techStack.slice(0, 5).map((t) => (
                    <Chip key={t} label={t} size="small" variant="outlined" sx={{ fontFamily: tokens.mono, fontSize: 11.5, color: 'rgba(255,255,255,0.88)', borderColor: 'rgba(255,255,255,0.2)' }} />
                  ))}
                </Box>
                <Box sx={{ mt: 'auto', pt: 2 }}>
                  <ButtonBase onClick={() => onOpen(p.id)} aria-label={tr(`${p.title} 상세 보기`, `View ${p.title} details`)} sx={{ gap: 1.25, fontSize: 16, fontWeight: 500, color: '#fff', borderRadius: 999, '&:hover .arrow': { transform: 'rotate(45deg)' } }}>
                    {tr('상세 보기', 'View details')}
                    <Box className="arrow" aria-hidden sx={{ width: 34, height: 34, borderRadius: '50%', bgcolor: '#fff', color: tokens.ink, display: 'grid', placeItems: 'center', transition: 'transform .3s' }}>
                      <NorthEastRoundedIcon sx={{ fontSize: 17 }} />
                    </Box>
                  </ButtonBase>
                </Box>
              </Card>
            </Reveal>
          )
        })}
      </Box>
      {total > projects.length && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: { xs: 6, md: 9 } }}>
          <Magnetic>
            <Button component={RouterLink} to="/about?section=projects" variant="outlined" size="large" sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.32)', px: { xs: 4, md: 6 }, py: { xs: 1.75, md: 2.5 }, fontSize: { xs: 17, md: 22 }, fontWeight: 500, '&:hover': { borderColor: '#fff', bgcolor: '#fff', color: tokens.ink } }}>
              {tr('전체 프로젝트 보기', 'View all projects')} ({total})
            </Button>
          </Magnetic>
        </Box>
      )}
    </Box>
  )
})
