import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined'
import ZoomInRoundedIcon from '@mui/icons-material/ZoomInRounded'
import { memo } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import type { ProjectItem, Skill } from '../../data/types'
import { tokens } from '../../theme'
import Reveal from '../common/Reveal'
import { StatusChip } from '../sections/Projects'

/** 화면 이미지가 아직 없을 때의 띠 — 실제 화면처럼 보이지 않도록 기술 스택만 담은 얇은 표지 */
function TypeCover({ project, index }: { project: ProjectItem; index: number }) {
  return (
    <Box
      aria-hidden
      sx={{
        height: 88,
        borderRadius: 2,
        px: 2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
        bgcolor: tokens.ink,
        color: tokens.bg,
        backgroundImage: 'linear-gradient(rgba(247,245,240,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(247,245,240,0.07) 1px, transparent 1px)',
        backgroundSize: '18px 18px',
        overflow: 'hidden',
      }}
    >
      <Typography className="mono" sx={{ fontSize: 30, fontWeight: 600, color: tokens.accent, lineHeight: 1 }}>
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
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
        {projects.map((p, i) => {
          const cover = p.images[0]
          const skills = skillsOf(p.id).slice(0, 4)
          return (
            <Reveal key={p.id} delay={Math.min(i * 0.05, 0.2)}>
              <Card component="article" aria-labelledby={`hp-${p.id}`} sx={{ height: '100%', p: { xs: 2, md: 2.5 }, display: 'flex', flexDirection: 'column', transition: 'border-color .2s, transform .25s', '&:hover': { borderColor: tokens.lineStrong, transform: 'translateY(-3px)' } }}>
                {cover ? (
                  <Box
                    component="button"
                    type="button"
                    onClick={() => onOpenImages(p.id)}
                    aria-label={`${p.title} 화면 ${p.images.length}장 크게 보기`}
                    sx={{ position: 'relative', p: 0, border: `1px solid ${tokens.line}`, borderRadius: 2, overflow: 'hidden', cursor: 'zoom-in', bgcolor: tokens.surfaceSunken, '&:hover img': { transform: 'scale(1.03)' } }}
                  >
                    <Box component="img" src={cover.src} alt="" loading="lazy" decoding="async" sx={{ display: 'block', width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', transition: 'transform .4s' }} />
                    <Box sx={{ position: 'absolute', right: 8, bottom: 8, display: 'inline-flex', alignItems: 'center', gap: 0.5, px: 1, py: 0.4, borderRadius: 1, bgcolor: 'rgba(27,36,51,0.78)', color: '#fff', fontSize: 12, fontFamily: tokens.mono }}>
                      <ZoomInRoundedIcon sx={{ fontSize: 15 }} /> {p.images.length}
                    </Box>
                  </Box>
                ) : (
                  <TypeCover project={p} index={i} />
                )}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mt: 2 }}>
                  <StatusChip status={p.status} />
                  {!cover && (
                    <Typography sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontSize: 12, color: tokens.muted }}>
                      <ImageOutlinedIcon sx={{ fontSize: 15 }} /> 화면 이미지 준비 중
                    </Typography>
                  )}
                </Box>
                <Typography id={`hp-${p.id}`} component="h3" sx={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.03em', mt: 1.25 }}>
                  {p.title}
                </Typography>
                <Typography className="mono" sx={{ fontSize: 12.5, color: tokens.muted }}>
                  {p.subtitle}
                </Typography>
                <Typography sx={{ fontSize: 15, color: tokens.ink2, mt: 1.25 }}>{p.summary}</Typography>
                <Box component="ul" aria-label="핵심 기능" sx={{ m: 0, mt: 1.5, pl: 2.25, display: 'grid', gap: 0.4, fontSize: 14, color: tokens.ink2, '& li::marker': { color: tokens.accent } }}>
                  {p.features.slice(0, 3).map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </Box>
                {skills.length > 0 && (
                  <Typography sx={{ fontSize: 12.5, color: tokens.muted, mt: 1.75 }}>
                    관련 역량 · <Box component="span" sx={{ color: tokens.ink2, fontWeight: 600 }}>{skills.map((s) => s.name).join(', ')}</Box>
                  </Typography>
                )}
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1.5 }}>
                  {p.techStack.slice(0, 5).map((t) => (
                    <Chip key={t} label={t} size="small" variant="outlined" sx={{ fontFamily: tokens.mono, fontSize: 11.5, borderColor: tokens.line }} />
                  ))}
                </Box>
                <Box sx={{ mt: 'auto', pt: 2 }}>
                  <Button onClick={() => onOpen(p.id)} endIcon={<ArrowForwardRoundedIcon />} sx={{ color: tokens.ink, px: 0 }} aria-label={`${p.title} 상세 보기`}>
                    상세 보기
                  </Button>
                </Box>
              </Card>
            </Reveal>
          )
        })}
      </Box>
      {total > projects.length && (
        <Button component={RouterLink} to="/about?section=projects" endIcon={<ArrowForwardRoundedIcon />} sx={{ mt: 3, color: tokens.ink }}>
          전체 프로젝트 보기 ({total})
        </Button>
      )}
    </Box>
  )
})
