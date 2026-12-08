import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CardActionArea from '@mui/material/CardActionArea'
import Card from '@mui/material/Card'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import NorthEastRoundedIcon from '@mui/icons-material/NorthEastRounded'
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import type { Domain, ProjectImage, ProjectItem, ProjectStatus } from '../../data/types'
import { tokens } from '../../theme'
import Reveal from '../common/Reveal'

const STATUS_STYLE: Record<ProjectStatus, { bg: string; fg: string }> = {
  '연구 중': { bg: tokens.accentSoft, fg: tokens.ink },
  '개발 중': { bg: tokens.ink, fg: tokens.bg },
  '운영 중': { bg: tokens.sageSoft, fg: tokens.sageInk },
  완료: { bg: tokens.surfaceSunken, fg: tokens.ink2 },
}

export function StatusChip({ status }: { status: ProjectStatus }) {
  const s = STATUS_STYLE[status] ?? STATUS_STYLE['완료']
  return <Chip label={status} size="small" sx={{ bgcolor: s.bg, color: s.fg, fontWeight: 700, fontSize: 12, height: 24 }} />
}

export function ProjectCard({ project, onOpen, index }: { project: ProjectItem; onOpen: () => void; index: number }) {
  const cover = project.images[0]
  return (
    <Card component="article" sx={{ height: '100%', transition: 'border-color .2s, transform .2s', '&:hover': { borderColor: tokens.lineStrong, transform: 'translateY(-2px)' } }}>
      <CardActionArea onClick={onOpen} aria-label={`${project.title} 자세히 보기`} sx={{ height: '100%', p: { xs: 2.5, md: 3 }, display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start' }}>
        {cover && (
          <Box component="img" src={cover.src} alt="" loading="lazy" sx={{ width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', borderRadius: 1.5, mb: 2, border: `1px solid ${tokens.line}` }} />
        )}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
          <Typography className="mono" sx={{ fontSize: 12, color: tokens.muted }}>
            {String(index + 1).padStart(2, '0')}
          </Typography>
          <StatusChip status={project.status} />
        </Box>
        <Typography component="h4" sx={{ fontSize: 21, fontWeight: 700, letterSpacing: '-0.025em', mt: 1.5 }}>
          {project.title}
        </Typography>
        <Typography className="mono" sx={{ fontSize: 12.5, color: tokens.muted, mt: 0.25 }}>
          {project.subtitle}
        </Typography>
        <Typography sx={{ fontSize: 15, color: tokens.ink2, mt: 1.25 }}>{project.summary}</Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, pt: 2, mt: 'auto' }}>
          {project.techStack.slice(0, 4).map((t) => (
            <Chip key={t} label={t} size="small" variant="outlined" sx={{ fontFamily: tokens.mono, fontSize: 11.5, borderColor: tokens.line }} />
          ))}
          {project.techStack.length > 4 && <Chip label={`+${project.techStack.length - 4}`} size="small" sx={{ fontFamily: tokens.mono, fontSize: 11.5 }} />}
        </Box>
        <Typography sx={{ display: 'flex', alignItems: 'center', gap: 0.5, fontSize: 13.5, fontWeight: 700, mt: 2 }}>
          자세히 보기 <NorthEastRoundedIcon sx={{ fontSize: 15 }} />
          {project.images.length > 0 && (
            <Box component="span" sx={{ ml: 'auto', display: 'inline-flex', alignItems: 'center', gap: 0.5, color: tokens.muted, fontWeight: 500, fontSize: 12.5 }}>
              <ImageOutlinedIcon sx={{ fontSize: 15 }} /> {project.images.length}
            </Box>
          )}
        </Typography>
      </CardActionArea>
    </Card>
  )
}

export function ProjectGrid({ items, onOpen }: { items: ProjectItem[]; onOpen: (id: string) => void }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' }, gap: 2, mt: 4 }}>
      {items.map((p, i) => (
        <Reveal key={p.id} delay={Math.min(i * 0.04, 0.2)}>
          <ProjectCard project={p} index={i} onOpen={() => onOpen(p.id)} />
        </Reveal>
      ))}
    </Box>
  )
}

/** 전체 화면 이미지 뷰어 — 좌우 화살표 키, 스와이프 없이 버튼으로 이동 */
function ImageViewer({ images, index, onClose, onIndex }: { images: ProjectImage[]; index: number | null; onClose: () => void; onIndex: (i: number) => void }) {
  const open = index !== null
  const img = open ? images[index] : null
  const go = (dir: number) => index !== null && onIndex((index + dir + images.length) % images.length)

  useEffect(() => {
    if (!open) return
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <Dialog open={open} onClose={onClose} fullScreen slotProps={{ paper: { sx: { bgcolor: 'rgba(20,26,36,0.96)', borderRadius: 0 } } }} aria-label="이미지 크게 보기">
      <IconButton aria-label="닫기" onClick={onClose} sx={{ position: 'absolute', top: 12, right: 12, color: '#fff', zIndex: 2 }}>
        <CloseRoundedIcon />
      </IconButton>
      <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', p: { xs: 2, md: 6 }, position: 'relative', minHeight: 0 }}>
        <AnimatePresence mode="wait">
          {img && (
            <motion.img
              key={img.id}
              src={img.src}
              alt={img.caption || '프로젝트 화면'}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', borderRadius: 8 }}
            />
          )}
        </AnimatePresence>
        {images.length > 1 && (
          <>
            <IconButton aria-label="이전 이미지" onClick={() => go(-1)} sx={{ position: 'absolute', left: 8, color: '#fff', bgcolor: 'rgba(255,255,255,0.08)' }}>
              <ChevronLeftRoundedIcon />
            </IconButton>
            <IconButton aria-label="다음 이미지" onClick={() => go(1)} sx={{ position: 'absolute', right: 8, color: '#fff', bgcolor: 'rgba(255,255,255,0.08)' }}>
              <ChevronRightRoundedIcon />
            </IconButton>
          </>
        )}
      </Box>
      <Typography sx={{ color: 'rgba(255,255,255,0.85)', textAlign: 'center', pb: 3, px: 2, fontSize: 14 }}>
        {img?.caption}
        {images.length > 1 && index !== null && (
          <Box component="span" className="mono" sx={{ ml: 1.5, opacity: 0.6 }}>
            {index + 1} / {images.length}
          </Box>
        )}
      </Typography>
    </Dialog>
  )
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Box component="section" sx={{ mt: 3.5 }}>
      <Typography component="h3" className="mono" sx={{ fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: tokens.muted, mb: 1.25 }}>
        {title}
      </Typography>
      {children}
    </Box>
  )
}

/** 프로젝트 상세 — 목적, 기능, 기술 스택, 링크, 화면 이미지 */
export function ProjectDialog({ project, domains, onClose }: { project: ProjectItem | null; domains: Domain[]; onClose: () => void }) {
  const fullScreen = useMediaQuery('(max-width:600px)')
  const [viewer, setViewer] = useState<number | null>(null)
  const [last, setLast] = useState(project)
  if (project && project !== last) setLast(project)
  const p = project ?? last // 닫히는 동안 내용이 사라지지 않게

  return (
    <>
      <Dialog open={!!project} onClose={onClose} fullWidth maxWidth="md" fullScreen={fullScreen} scroll="body" aria-labelledby="project-dialog-title">
        {p && (
          <DialogContent sx={{ p: { xs: 3, md: 5 }, position: 'relative' }}>
            <IconButton aria-label="닫기" onClick={onClose} sx={{ position: 'absolute', top: 12, right: 12 }}>
              <CloseRoundedIcon />
            </IconButton>
            <StatusChip status={p.status} />
            <Typography id="project-dialog-title" component="h2" sx={{ fontSize: { xs: 28, md: 36 }, fontWeight: 700, letterSpacing: '-0.035em', mt: 1.5, pr: 4 }}>
              {p.title}
            </Typography>
            <Typography className="mono" sx={{ fontSize: 13.5, color: tokens.muted, mt: 0.5 }}>
              {p.subtitle}
            </Typography>
            <Typography sx={{ fontSize: { xs: 17, md: 18 }, fontWeight: 500, mt: 2.5 }}>{p.summary}</Typography>

            {p.images.length > 0 && (
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: p.images.length > 1 ? '1fr 1fr' : '1fr' }, gap: 1.5, mt: 3 }}>
                {p.images.map((img, i) => (
                  <Box
                    key={img.id}
                    component="button"
                    type="button"
                    onClick={() => setViewer(i)}
                    aria-label={`${img.caption || `화면 ${i + 1}`} 크게 보기`}
                    sx={{ p: 0, border: `1px solid ${tokens.line}`, borderRadius: 1.5, overflow: 'hidden', cursor: 'zoom-in', bgcolor: tokens.surfaceSunken, textAlign: 'left' }}
                  >
                    <Box component="img" src={img.src} alt="" loading="lazy" sx={{ display: 'block', width: '100%', aspectRatio: '16 / 10', objectFit: 'cover' }} />
                    {img.caption && <Typography sx={{ fontSize: 13, color: tokens.ink2, px: 1.5, py: 1, fontFamily: tokens.sans }}>{img.caption}</Typography>}
                  </Box>
                ))}
              </Box>
            )}

            <Block title="Purpose · 개발 목적">
              <Typography sx={{ fontSize: 16, color: tokens.ink2 }}>{p.purpose}</Typography>
            </Block>
            <Block title="Features · 구현 기능">
              <Box component="ul" sx={{ m: 0, pl: 2.25, display: 'grid', gap: 0.6, fontSize: 15.5, '& li::marker': { color: tokens.accent } }}>
                {p.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </Box>
            </Block>
            <Block title="Tech Stack">
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                {p.techStack.map((t) => (
                  <Chip key={t} label={t} size="small" sx={{ fontFamily: tokens.mono, fontSize: 12, bgcolor: tokens.surfaceSunken }} />
                ))}
              </Box>
            </Block>
            {p.domains.length > 0 && (
              <Block title="Domains · 연결 영역">
                <Typography sx={{ fontSize: 15, color: tokens.ink2 }}>
                  {p.domains.map((id) => domains.find((d) => d.id === id)?.ko ?? id).join(' · ')}
                </Typography>
              </Block>
            )}
            {p.links.length > 0 && (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 4 }}>
                {p.links.map((l) => (
                  <Button key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" variant="outlined" endIcon={<NorthEastRoundedIcon />}>
                    {l.label}
                  </Button>
                ))}
              </Box>
            )}
          </DialogContent>
        )}
      </Dialog>
      {p && <ImageViewer images={p.images} index={viewer} onClose={() => setViewer(null)} onIndex={setViewer} />}
    </>
  )
}
