import { tr } from '../../i18n'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Typography from '@mui/material/Typography'
import NorthEastRoundedIcon from '@mui/icons-material/NorthEastRounded'
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined'
import ZoomInRoundedIcon from '@mui/icons-material/ZoomInRounded'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { memo, useRef, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import type { ProjectItem, Skill } from '../../data/types'
import { tokens } from '../../theme'
import Hotspots, { validHotspots } from '../common/Hotspots'
import Reveal from '../common/Reveal'
import { StatusChip } from '../sections/Projects'
import Magnetic from '../fx/Magnetic'

/** 화면 이미지가 아직 없을 때의 표지 — 실제 화면처럼 보이지 않도록 번호와 기술 스택만 */
function TypeCover({ project, index }: { project: ProjectItem; index: number }) {
  return (
    <Box
      aria-hidden
      sx={{
        aspectRatio: '16 / 9',
        borderRadius: '12px',
        p: { xs: 2, md: 3 },
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        bgcolor: tokens.darkSurface,
        color: '#fff',
        border: '1px solid rgba(255,255,255,0.08)',
        backgroundImage: 'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1.2px), radial-gradient(90% 80% at 100% 100%, rgba(91,91,214,0.45), transparent 60%)',
        backgroundSize: '22px 22px, 100% 100%',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
        <Typography className="mono" sx={{ fontSize: 12, opacity: 0.6 }}>
          {project.subtitle}
        </Typography>
        <Typography sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontSize: 12, opacity: 0.6, flexShrink: 0 }}>
          <ImageOutlinedIcon sx={{ fontSize: 15 }} /> {tr('화면 준비 중', 'Screens coming soon')}
        </Typography>
      </Box>
      <Box>
        <Typography className="mono" sx={{ fontSize: { xs: 40, md: 56 }, fontWeight: 500, lineHeight: 1, color: tokens.indigo }}>
          {String(index + 1).padStart(2, '0')}
        </Typography>
        <Typography className="mono" sx={{ fontSize: 12, opacity: 0.7, mt: 1.5 }}>
          {project.techStack.slice(0, 4).join(' · ')}
        </Typography>
      </Box>
    </Box>
  )
}

interface RowProps {
  project: ProjectItem
  index: number
  skills: Skill[]
  onOpen: (id: string) => void
  onOpenImages: (id: string) => void
}

/** 프로젝트 한 줄 — 큰 화면(설명 점 포함) + 설명. 데스크톱에서 좌우를 번갈아 놓는다 */
function ShowcaseRow({ project: p, index, skills, onOpen, onOpenImages }: RowProps) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<string | null>(null)
  const cover = p.images[0]
  const spots = validHotspots(cover?.hotspots)
  // 스크롤할 때 화면이 살짝 느리게 따라오는 깊이감 (동작 줄이기면 끔)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [36, -36])
  const flip = index % 2 === 1
  // 설명 점이 있으면 그 설명을, 없으면 핵심 기능을 번호 목록으로
  const points = spots.length ? spots.map((h) => ({ id: h.id, text: h.label })) : p.features.slice(0, 4).map((f, i) => ({ id: `f-${i}`, text: f }))

  return (
    <Box
      ref={ref}
      component="article"
      aria-labelledby={`hp-${p.id}`}
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: flip ? 'minmax(0, 1fr) minmax(0, 1.35fr)' : 'minmax(0, 1.35fr) minmax(0, 1fr)' },
        gap: { xs: 3, md: 6 },
        alignItems: 'center',
      }}
    >
      {/* 화면 */}
      <Box sx={{ order: { md: flip ? 2 : 1 }, minWidth: 0 }}>
        <motion.div style={reduce ? undefined : { y }}>
          {cover ? (
            <Box sx={{ position: 'relative', borderRadius: '12px', bgcolor: tokens.darkSurface, p: { xs: 0.75, md: 1 }, border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 40px 80px -40px rgba(0,0,0,0.7)' }}>
              {/* 창 막대 — 실제 서비스 화면임을 알려 주는 얇은 틀 */}
              <Box aria-hidden sx={{ display: 'flex', gap: 0.6, px: 0.75, pb: { xs: 0.75, md: 1 } }}>
                {[0, 1, 2].map((k) => (
                  <Box key={k} sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.18)' }} />
                ))}
              </Box>
              <Box sx={{ position: 'relative', borderRadius: '8px', overflow: spots.length ? 'visible' : 'hidden' }}>
                <Box component="img" src={cover.src} alt={cover.caption || tr(`${p.title} 화면`, `${p.title} screen`)} loading="lazy" decoding="async" sx={{ display: 'block', width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', objectPosition: 'top left', borderRadius: '8px' }} />
                <Hotspots hotspots={spots} active={active} onActive={setActive} />
                <ButtonBase
                  onClick={() => onOpenImages(p.id)}
                  aria-label={tr(`${p.title} 화면 ${p.images.length}장 크게 보기`, `View ${p.images.length} ${p.title} screens`)}
                  data-cursor={tr('확대', 'Zoom')}
                  sx={{ position: 'absolute', right: 10, bottom: 10, zIndex: 4, gap: 0.5, px: 1.1, py: 0.5, borderRadius: '6px', bgcolor: 'rgba(10,16,36,0.82)', color: '#fff', fontSize: 12, fontFamily: tokens.mono, transition: 'background-color .2s', '&:hover': { bgcolor: tokens.navy } }}
                >
                  <ZoomInRoundedIcon sx={{ fontSize: 15 }} /> {p.images.length}
                </ButtonBase>
              </Box>
            </Box>
          ) : (
            <TypeCover project={p} index={index} />
          )}
        </motion.div>
      </Box>

      {/* 설명 */}
      <Box sx={{ order: { md: flip ? 1 : 2 }, minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flexWrap: 'wrap' }}>
          <Typography className="mono" sx={{ fontSize: 13, color: tokens.indigo, fontWeight: 600 }}>
            {String(index + 1).padStart(2, '0')}
          </Typography>
          <StatusChip status={p.status} onDark />
        </Box>
        <Typography id={`hp-${p.id}`} component="h3" sx={{ fontSize: { xs: 28, md: 40 }, fontWeight: 600, letterSpacing: '-0.04em', lineHeight: 1.1, mt: 1.5 }}>
          {p.title}
        </Typography>
        <Typography sx={{ fontSize: 14, color: 'rgba(255,255,255,0.6)', mt: 0.75 }}>{p.subtitle}</Typography>
        <Typography sx={{ fontSize: { xs: 15.5, md: 17 }, color: 'rgba(255,255,255,0.88)', mt: 2, lineHeight: 1.7 }}>{p.summary}</Typography>
        {/* 성과·역할이 입력된 경우에만: 대표 성과 최대 2개 + 내 역할 */}
        {(() => {
          const outs = (p.outcomes ?? []).filter((o) => o.trim()).slice(0, 2)
          const role = p.role?.trim()
          if (!outs.length && !role) return null
          return (
            <Box sx={{ mt: 2.5, display: 'grid', gap: 1 }}>
              {outs.map((o) => (
                <Box key={o} sx={{ display: 'flex', gap: 1.25, alignItems: 'flex-start', px: 1.75, py: 1.25, borderRadius: '10px', bgcolor: 'rgba(255,107,53,0.12)', border: '1px solid rgba(255,107,53,0.35)' }}>
                  <Box component="span" className="mono" sx={{ fontSize: 11, letterSpacing: '0.08em', color: tokens.accent, mt: '3px', flexShrink: 0 }}>{tr('성과', 'RESULT')}</Box>
                  <Typography sx={{ fontSize: { xs: 14.5, md: 15.5 }, fontWeight: 600, color: '#fff', lineHeight: 1.5 }}>{o}</Typography>
                </Box>
              ))}
              {role && (
                <Typography sx={{ fontSize: 13.5, color: 'rgba(255,255,255,0.7)' }}>
                  <Box component="span" className="mono" sx={{ fontSize: 11, letterSpacing: '0.08em', color: 'rgba(255,255,255,0.5)', mr: 1 }}>{tr('내 역할', 'ROLE')}</Box>
                  {role}
                </Typography>
              )}
            </Box>
          )
        })()}

        {points.length > 0 && (
          <Box component="ol" aria-label={spots.length ? tr('화면 설명', 'Screen notes') : tr('핵심 기능', 'Key features')} sx={{ listStyle: 'none', m: 0, p: 0, mt: 2.5, display: 'grid', gap: 0.5 }}>
            {points.map((pt, i) => {
              const on = active === pt.id
              return (
                <Box
                  component="li"
                  key={pt.id}
                  onPointerEnter={spots.length ? () => setActive(pt.id) : undefined}
                  onPointerLeave={spots.length ? () => setActive(null) : undefined}
                  sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5, py: 0.75, px: 1, mx: -1, borderRadius: '8px', fontSize: 14.5, color: on ? '#fff' : 'rgba(255,255,255,0.72)', bgcolor: on ? 'rgba(255,255,255,0.07)' : 'transparent', transition: 'background-color .2s, color .2s' }}
                >
                  <Box component="span" className="mono" sx={{ fontSize: 12, fontWeight: 700, color: on ? tokens.accent : tokens.indigo, flexShrink: 0, transition: 'color .2s' }}>
                    {String(i + 1).padStart(2, '0')}
                  </Box>
                  {pt.text}
                </Box>
              )
            })}
          </Box>
        )}

        {skills.length > 0 && (
          <Typography sx={{ fontSize: 12.5, color: 'rgba(255,255,255,0.6)', mt: 2 }}>
            {tr('관련 역량', 'Related skills')} · <Box component="span" sx={{ color: 'rgba(255,255,255,0.88)', fontWeight: 600 }}>{skills.map((s) => s.name).join(', ')}</Box>
          </Typography>
        )}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1.5 }}>
          {p.techStack.slice(0, 6).map((t) => (
            <Box key={t} component="span" className="mono" sx={{ fontSize: 11.5, px: 1, py: 0.35, borderRadius: '6px', color: 'rgba(255,255,255,0.85)', border: '1px solid rgba(255,255,255,0.18)' }}>
              {t}
            </Box>
          ))}
        </Box>
        <ButtonBase
          onClick={() => onOpen(p.id)}
          aria-label={tr(`${p.title} 상세 보기`, `View ${p.title} details`)}
          data-cursor={tr('열기', 'Open')}
          sx={{ mt: 3, gap: 1.25, fontSize: 16, fontWeight: 500, color: '#fff', borderRadius: '8px', '&:hover .arrow': { transform: 'rotate(45deg)', bgcolor: tokens.accent } }}
        >
          {tr('기능과 구조 자세히 보기', 'See how it works')}
          <Box className="arrow" aria-hidden sx={{ width: 34, height: 34, borderRadius: '50%', bgcolor: '#fff', color: tokens.navy, display: 'grid', placeItems: 'center', transition: 'transform .3s, background-color .3s' }}>
            <NorthEastRoundedIcon sx={{ fontSize: 17 }} />
          </Box>
        </ButtonBase>
      </Box>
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

/** 프로젝트 쇼케이스 — 어두운 띠 안에서 프로젝트를 큰 화면 + 설명 줄로 하나씩 */
export default memo(function HomeProjects({ projects, skillsOf, total, onOpen, onOpenImages }: Props) {
  return (
    <Box>
      <Box sx={{ display: 'grid', gap: { xs: 9, md: 14 } }}>
        {projects.map((p, i) => (
          <Reveal key={p.id} delay={0.05}>
            <ShowcaseRow project={p} index={i} skills={skillsOf(p.id).slice(0, 4)} onOpen={onOpen} onOpenImages={onOpenImages} />
          </Reveal>
        ))}
      </Box>
      {total > projects.length && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: { xs: 8, md: 12 } }}>
          <Magnetic>
            <Button component={RouterLink} to="/about?section=projects" variant="outlined" size="large" sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.32)', px: { xs: 4, md: 6 }, py: { xs: 1.75, md: 2.5 }, fontSize: { xs: 17, md: 22 }, fontWeight: 500, '&:hover': { borderColor: '#fff', bgcolor: '#fff', color: tokens.navy } }}>
              {tr('전체 프로젝트 보기', 'View all projects')} ({total})
            </Button>
          </Magnetic>
        </Box>
      )}
    </Box>
  )
})
