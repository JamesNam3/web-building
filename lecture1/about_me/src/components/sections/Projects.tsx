import { projectStatusLabel, tr } from '../../i18n'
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
import FitScreenRoundedIcon from '@mui/icons-material/FitScreenRounded'
import ZoomInRoundedIcon from '@mui/icons-material/ZoomInRounded'
import ZoomOutRoundedIcon from '@mui/icons-material/ZoomOutRounded'
import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import type { Domain, ProjectImage, ProjectItem, ProjectStatus } from '../../data/types'
import { tokens } from '../../theme'
import Reveal from '../common/Reveal'

const STATUS_STYLE: Record<ProjectStatus, { bg: string; fg: string }> = {
  '연구 중': { bg: tokens.accentSoft, fg: tokens.ink },
  '개발 중': { bg: tokens.ink, fg: tokens.bg },
  '운영 중': { bg: tokens.sageSoft, fg: tokens.sageInk },
  완료: { bg: tokens.surfaceSunken, fg: tokens.ink2 },
}

/** 어두운 바탕용 상태 점 색 */
const STATUS_DOT: Record<ProjectStatus, string> = { '연구 중': tokens.accent, '개발 중': '#8E8EF0', '운영 중': tokens.sage, 완료: 'rgba(255,255,255,0.7)' }

/** onDark: 어두운 띠 위 — 밝은 반투명 바탕 + 상태색 점 (어두운 상태색이 묻히지 않게) */
export function StatusChip({ status, onDark = false }: { status: ProjectStatus; onDark?: boolean }) {
  const s = STATUS_STYLE[status] ?? STATUS_STYLE['완료']
  if (onDark)
    return (
      <Chip
        label={projectStatusLabel(status)}
        size="small"
        icon={<Box component="span" aria-hidden sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: `${STATUS_DOT[status] ?? '#fff'} !important`, ml: '8px !important' }} />}
        sx={{ bgcolor: 'rgba(255,255,255,0.1)', color: '#fff', border: '1px solid rgba(255,255,255,0.18)', fontWeight: 700, fontSize: 12, height: 24, borderRadius: '6px' }}
      />
    )
  return <Chip label={projectStatusLabel(status)} size="small" sx={{ bgcolor: s.bg, color: s.fg, fontWeight: 700, fontSize: 12, height: 24 }} />
}

export function ProjectCard({ project, onOpen, index }: { project: ProjectItem; onOpen: () => void; index: number }) {
  const cover = project.images[0]
  return (
    <Card component="article" sx={{ height: '100%', transition: 'border-color .2s, transform .2s', '&:hover': { borderColor: tokens.lineStrong, transform: 'translateY(-2px)' } }}>
      <CardActionArea onClick={onOpen} aria-label={tr(`${project.title} 자세히 보기`, `View ${project.title} details`)} sx={{ height: '100%', p: { xs: 2.5, md: 3 }, display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start' }}>
        {cover && (
          <Box component="img" src={cover.src} alt="" loading="lazy" sx={{ width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', borderRadius: 1.5, mb: 2, border: `1px solid ${tokens.line}` }} />
        )}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
          <Typography className="mono" sx={{ fontSize: 12, color: tokens.muted }}>
            {String(index + 1).padStart(2, '0')}
          </Typography>
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            {project.isPublished === false && <Chip label={tr('비공개', 'Hidden')} size="small" sx={{ height: 24, fontSize: 12, fontWeight: 700, bgcolor: tokens.surfaceSunken }} />}
            <StatusChip status={project.status} />
          </Box>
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
          {tr('자세히 보기', 'View details')} <NorthEastRoundedIcon sx={{ fontSize: 15 }} />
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

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/**
 * 전체 화면 이미지 뷰어 — 확대·축소(버튼, Ctrl/⌘+휠, 더블클릭, 두 손가락), 확대 후 끌어서 이동,
 * 좌우 화살표 키·스와이프·썸네일로 화면 이동.
 */
export function ImageViewer({ images, index, onClose, onIndex }: { images: ProjectImage[]; index: number | null; onClose: () => void; onIndex: (i: number) => void }) {
  const open = index !== null
  const img = open ? images[index] : null
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const stageRef = useRef<HTMLDivElement | null>(null)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const gesture = useRef<{ startX: number; startY: number; panX: number; panY: number; dist: number; zoom: number } | null>(null)

  const reset = () => {
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }
  const go = (dir: number) => {
    if (index === null || images.length < 2) return
    reset()
    onIndex((index + dir + images.length) % images.length)
  }
  const zoomBy = (f: number) =>
    setZoom((z) => {
      const nz = clamp(z * f, 1, 4)
      if (nz === 1) setPan({ x: 0, y: 0 })
      return nz
    })

  useEffect(() => {
    if (!open) return
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
      if (e.key === '+' || e.key === '=') zoomBy(1.25)
      if (e.key === '-') zoomBy(0.8)
      if (e.key === '0') reset()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // Ctrl/⌘ + 휠 확대 (페이지 확대를 막으려면 passive 가 아닌 리스너가 필요)
  const setStage = useCallback((el: HTMLDivElement | null) => {
    stageRef.current?.removeEventListener('wheel', onWheelNative)
    stageRef.current = el
    el?.addEventListener('wheel', onWheelNative, { passive: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  function onWheelNative(e: WheelEvent) {
    if (!e.ctrlKey && !e.metaKey) return
    e.preventDefault()
    setZoom((z) => {
      const nz = clamp(z * (e.deltaY < 0 ? 1.12 : 0.89), 1, 4)
      if (nz === 1) setPan({ x: 0, y: 0 })
      return nz
    })
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      /* 캡처 실패는 무시 */
    }
    const pts = [...pointers.current.values()]
    const dist = pts.length === 2 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0
    gesture.current = { startX: e.clientX, startY: e.clientY, panX: pan.x, panY: pan.y, dist, zoom }
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId) || !gesture.current) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const g = gesture.current
    const pts = [...pointers.current.values()]
    if (pts.length === 2 && g.dist) {
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)
      setZoom(clamp((g.zoom * d) / g.dist, 1, 4))
    } else if (zoom > 1) {
      setPan({ x: g.panX + (e.clientX - g.startX), y: g.panY + (e.clientY - g.startY) })
    }
  }
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const g = gesture.current
    pointers.current.delete(e.pointerId)
    // 확대하지 않은 상태에서 좌우로 밀면 이전/다음 화면
    if (g && zoom === 1 && pointers.current.size === 0 && e.pointerType !== 'mouse') {
      const dx = e.clientX - g.startX
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(e.clientY - g.startY)) go(dx < 0 ? 1 : -1)
    }
    if (!pointers.current.size) gesture.current = null
  }

  const close = () => {
    reset()
    onClose()
  }
  const ctl = { color: '#fff', bgcolor: 'rgba(255,255,255,0.1)', '&:hover': { bgcolor: 'rgba(255,255,255,0.18)' }, '&.Mui-disabled': { color: 'rgba(255,255,255,0.3)' } }

  return (
    <Dialog open={open} onClose={close} fullScreen slotProps={{ paper: { sx: { bgcolor: 'rgba(20,26,36,0.97)', borderRadius: 0 } } }} aria-label={tr('프로젝트 화면 크게 보기', 'Project screen viewer')}>
      <Box sx={{ position: 'absolute', top: 12, right: 12, zIndex: 2, display: 'flex', gap: 1 }}>
        <IconButton aria-label={tr('축소', 'Zoom out')} onClick={() => zoomBy(0.8)} disabled={zoom <= 1} sx={ctl}>
          <ZoomOutRoundedIcon />
        </IconButton>
        <Box className="mono" aria-live="polite" sx={{ color: '#fff', fontSize: 13, alignSelf: 'center', minWidth: 44, textAlign: 'center' }}>
          {Math.round(zoom * 100)}%
        </Box>
        <IconButton aria-label={tr('확대', 'Zoom in')} onClick={() => zoomBy(1.25)} disabled={zoom >= 4} sx={ctl}>
          <ZoomInRoundedIcon />
        </IconButton>
        <IconButton aria-label={tr('원래 크기', 'Actual size')} onClick={reset} disabled={zoom === 1} sx={ctl}>
          <FitScreenRoundedIcon />
        </IconButton>
        <IconButton aria-label={tr('닫기', 'Close')} onClick={close} sx={ctl}>
          <CloseRoundedIcon />
        </IconButton>
      </Box>
      <Box
        ref={setStage}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={() => (zoom > 1 ? reset() : setZoom(2))}
        sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', p: { xs: 2, md: 7 }, position: 'relative', minHeight: 0, overflow: 'hidden', touchAction: 'none', cursor: zoom > 1 ? 'grab' : 'zoom-in', userSelect: 'none' }}
      >
        <AnimatePresence mode="wait">
          {img && (
            <motion.img
              key={img.id}
              src={img.src}
              alt={img.caption || tr('프로젝트 화면', 'Project screen')}
              draggable={false}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', borderRadius: 8, transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transition: gesture.current ? 'none' : 'transform .15s' }}
            />
          )}
        </AnimatePresence>
        {images.length > 1 && (
          <>
            <IconButton aria-label={tr('이전 화면', 'Previous screen')} onClick={() => go(-1)} onPointerDown={(e) => e.stopPropagation()} sx={{ ...ctl, position: 'absolute', left: 8 }}>
              <ChevronLeftRoundedIcon />
            </IconButton>
            <IconButton aria-label={tr('다음 화면', 'Next screen')} onClick={() => go(1)} onPointerDown={(e) => e.stopPropagation()} sx={{ ...ctl, position: 'absolute', right: 8 }}>
              <ChevronRightRoundedIcon />
            </IconButton>
          </>
        )}
      </Box>
      <Box sx={{ pb: 2.5, px: 2, textAlign: 'center' }}>
        <Typography sx={{ color: 'rgba(255,255,255,0.85)', fontSize: 14 }}>
          {img?.caption}
          {images.length > 1 && index !== null && (
            <Box component="span" className="mono" sx={{ ml: 1.5, opacity: 0.6 }}>
              {index + 1} / {images.length}
            </Box>
          )}
        </Typography>
        {images.length > 1 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mt: 1.5, overflowX: 'auto' }}>
            {images.map((im, i) => (
              <Box
                key={im.id}
                component="button"
                type="button"
                aria-label={tr(`${i + 1}번째 화면`, `Screen ${i + 1}`)}
                aria-current={i === index}
                onClick={() => {
                  reset()
                  onIndex(i)
                }}
                sx={{ p: 0, border: `2px solid ${i === index ? tokens.accent : 'transparent'}`, borderRadius: 1, overflow: 'hidden', cursor: 'pointer', flexShrink: 0, bgcolor: 'transparent', opacity: i === index ? 1 : 0.6 }}
              >
                <Box component="img" src={im.src} alt="" sx={{ display: 'block', width: 64, height: 40, objectFit: 'cover' }} />
              </Box>
            ))}
          </Box>
        )}
        <Typography sx={{ color: 'rgba(255,255,255,0.45)', fontSize: 12, mt: 1, display: { xs: 'none', md: 'block' } }}>{tr('더블클릭·Ctrl+휠로 확대 · 끌어서 이동 · ← → 화면 이동', 'Double-click or Ctrl+wheel to zoom · drag to pan · ← → to switch screens')}</Typography>
      </Box>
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
            <IconButton aria-label={tr('닫기', 'Close')} onClick={onClose} sx={{ position: 'absolute', top: 12, right: 12 }}>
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
                    aria-label={tr(`${img.caption || `화면 ${i + 1}`} 크게 보기`, `View ${img.caption || `screen ${i + 1}`} full size`)}
                    sx={{ p: 0, border: `1px solid ${tokens.line}`, borderRadius: 1.5, overflow: 'hidden', cursor: 'zoom-in', bgcolor: tokens.surfaceSunken, textAlign: 'left' }}
                  >
                    <Box component="img" src={img.src} alt="" loading="lazy" sx={{ display: 'block', width: '100%', aspectRatio: '16 / 10', objectFit: 'cover' }} />
                    {img.caption && <Typography sx={{ fontSize: 13, color: tokens.ink2, px: 1.5, py: 1, fontFamily: tokens.sans }}>{img.caption}</Typography>}
                  </Box>
                ))}
              </Box>
            )}

            {(p.role?.trim() || (p.outcomes ?? []).some((o) => o.trim())) && (
              <Box sx={{ mt: 3, p: { xs: 2, md: 2.5 }, borderRadius: '14px', bgcolor: tokens.mist, border: `1px solid ${tokens.line}`, display: 'grid', gap: 1.75 }}>
                {p.role?.trim() && (
                  <Box>
                    <Typography component="h3" className="mono" sx={{ fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: tokens.indigoInk, mb: 0.5 }}>{tr('Role · 내 역할', 'My role')}</Typography>
                    <Typography sx={{ fontSize: 15.5, color: tokens.navy, fontWeight: 500 }}>{p.role}</Typography>
                  </Box>
                )}
                {(p.outcomes ?? []).some((o) => o.trim()) && (
                  <Box>
                    <Typography component="h3" className="mono" sx={{ fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: tokens.indigoInk, mb: 0.75 }}>{tr('Outcomes · 성과', 'Outcomes')}</Typography>
                    <Box component="ul" sx={{ m: 0, pl: 2.25, display: 'grid', gap: 0.6, fontSize: 15.5, color: tokens.navy, fontWeight: 600, '& li::marker': { color: tokens.accent } }}>
                      {(p.outcomes ?? []).filter((o) => o.trim()).map((o) => (
                        <li key={o}>{o}</li>
                      ))}
                    </Box>
                  </Box>
                )}
              </Box>
            )}
            <Block title={tr('Purpose · 개발 목적', 'Purpose')}>
              <Typography sx={{ fontSize: 16, color: tokens.ink2 }}>{p.purpose}</Typography>
            </Block>
            <Block title={tr('Features · 구현 기능', 'Features')}>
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
              <Block title={tr('Domains · 연결 영역', 'Domains')}>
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
