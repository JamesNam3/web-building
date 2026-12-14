import { tr } from '../../i18n'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import WorkOutlineRoundedIcon from '@mui/icons-material/WorkOutlineRounded'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { memo, useRef, useState } from 'react'
import useMediaQuery from '@mui/material/useMediaQuery'
import ButtonBase from '@mui/material/ButtonBase'
import Snackbar from '@mui/material/Snackbar'
import NorthEastRoundedIcon from '@mui/icons-material/NorthEastRounded'
import { StatusChip } from '../sections/Projects'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded'
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded'
import LinkedInIcon from '@mui/icons-material/LinkedIn'
import GitHubIcon from '@mui/icons-material/GitHub'
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined'
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import { isHttpUrl, isValidEmail } from '../../lib/image'
import type { BasicInfo, Domain, DomainId, DomainLink, Metric, ProjectItem, Skill } from '../../data/types'
import { tokens } from '../../theme'
import ContactActions from '../about/ContactActions'
import { initialsOf } from '../about/ProfileHero'
import TiltAvatar from '../about/TiltAvatar'
import Reveal from '../common/Reveal'
import Magnetic from '../fx/Magnetic'
import RiseText from '../fx/RiseText'
import HeroNetwork from './HeroNetwork'
import ProcessLine from './ProcessLine'

/** CTA 화살표가 hover·focus 때 진행 방향으로 살짝 움직인다 */
const ARROW_HOVER = {
  '& .cta-arrow, & .cta-arrow-down': { transition: 'transform .3s cubic-bezier(.22,1,.36,1)' },
  // 버튼을 감싼 상자에 줄 때(& .MuiButton-root)와 버튼 자신에 줄 때(&.MuiButton-root) 모두
  '& .MuiButton-root:is(:hover, :focus-visible) .cta-arrow, &.MuiButton-root:is(:hover, :focus-visible) .cta-arrow': { transform: 'translateX(4px)' },
  '& .MuiButton-root:is(:hover, :focus-visible) .cta-arrow-down': { transform: 'translateY(3px)' },
  '@media (prefers-reduced-motion: reduce)': { '& .cta-arrow, & .cta-arrow-down': { transition: 'none' } },
}

/** 주요 CTA — 은은한 빛줄기가 주기적으로 지나가고, hover 때 한 번 더 빠르게 (동작 줄이기면 끔) */
const PRIMARY_SHINE = {
  position: 'relative',
  overflow: 'hidden',
  px: { xs: 2.75, md: 3.25 },
  boxShadow: '0 10px 24px -12px rgba(15,26,58,0.6)',
  transition: 'box-shadow .3s, transform .3s',
  '&:hover': { boxShadow: '0 16px 32px -14px rgba(15,26,58,0.75)' },
  '&::after': {
    content: '""',
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '-60%',
    width: '40%',
    background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.28), transparent)',
    transform: 'skewX(-20deg)',
    animation: 'cta-shine 5s ease-in-out 1.6s infinite',
    pointerEvents: 'none',
  },
  '&:hover::after': { animation: 'cta-shine 0.9s ease-out' },
  '@keyframes cta-shine': { '0%': { left: '-60%' }, '22%, 100%': { left: '130%' } },
  '@media (prefers-reduced-motion: reduce)': { '&::after': { animation: 'none', display: 'none' } },
} as const

/** 소셜 아이콘 — 테두리 원, hover 때 네이비로 채워지고 살짝 떠오른다 */
const SOCIAL_SX = {
  width: 44,
  height: 44,
  color: tokens.navy,
  border: `1px solid ${tokens.line}`,
  transition: 'background-color .2s, color .2s, border-color .2s, transform .2s',
  '&:hover, &.Mui-focusVisible': { bgcolor: tokens.navy, color: '#fff', borderColor: tokens.navy, transform: 'translateY(-2px)' },
  '& svg': { fontSize: 21 },
  '@media (prefers-reduced-motion: reduce)': { '&:hover': { transform: 'none' } },
} as const

/**
 * Hero 반응형 구간 — 모바일 ≤767px · 태블릿 768–1199px · 데스크톱 ≥1200px.
 * twoCol: 글 칸이 충분히 넓어지는 1024px 부터 좌우 2단 (그보다 좁은 태블릿은 세로로 쌓고 네트워크 폭을 제한)
 */
export function useHeroLayout() {
  const mobile = useMediaQuery('(max-width:767.98px)', { noSsr: true })
  const desktop = useMediaQuery('(min-width:1200px)', { noSsr: true })
  const twoCol = useMediaQuery('(min-width:1024px)', { noSsr: true })
  const tiny = useMediaQuery('(max-width:374.98px)', { noSsr: true })
  return { mobile, tablet: !mobile && !desktop, desktop, twoCol, tiny }
}

/** 학력 중 가장 높은 학위(박사 → 석사 → 학사)를 짧게 */
function topDegree(education: string[]) {
  return education.find((e) => e.includes('박사') || /ph\.?\s?d/i.test(e)) ?? education.find((e) => e.includes('석사') || /master|mba/i.test(e)) ?? education[education.length - 1] ?? ''
}

/** 프로필 패널 — Cuberto 의 검은 미디어 카드처럼 넓고 어두운 면. 값은 모두 About Me basicInfo 에서 */
const ProfilePanel = memo(function ProfilePanel({ info }: { info: BasicInfo }) {
  const reduce = useReducedMotion()
  return (
    <motion.aside
      aria-label={tr('프로필', 'Profile')}
      data-theme="dark"
      initial={reduce ? false : { opacity: 0, y: 40, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.35 }}
    >
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          bgcolor: tokens.navy,
          color: '#fff',
          borderRadius: '16px',
          p: { xs: 3, sm: 4, md: 5 },
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) minmax(0, 1fr)' },
          gap: { xs: 4, md: 6 },
          alignItems: 'center',
          // 인디고 점 격자 + 오른쪽 아래 은은한 인디고 빛 — 데이터·네트워크 모티프 (Hero 네트워크와 같은 색)
          '&::before': {
            content: '""',
            position: 'absolute',
            inset: 0,
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.10) 1px, transparent 1.2px)',
            backgroundSize: '22px 22px',
            maskImage: 'linear-gradient(115deg, transparent 35%, #000 100%)',
            WebkitMaskImage: 'linear-gradient(115deg, transparent 35%, #000 100%)',
            pointerEvents: 'none',
          },
          '&::after': {
            content: '""',
            position: 'absolute',
            right: { xs: '-45%', md: '-10%' },
            bottom: '-70%',
            width: { xs: 480, md: 680 },
            aspectRatio: '1',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(91,91,214,0.42) 0%, rgba(91,91,214,0.16) 38%, transparent 66%)',
            pointerEvents: 'none',
          },
          '& > *': { zIndex: 1 },
        }}
      >
        <Box sx={{ position: 'relative', minWidth: 0 }}>
          <Box sx={{ display: 'flex', gap: 2.5, alignItems: 'center' }}>
            <TiltAvatar src={info.photo} name={info.name} initials={initialsOf(info.englishName, info.name)} size={{ xs: 88, md: 120 }} />
            <Box sx={{ minWidth: 0 }}>
              <Typography component="p" sx={{ fontSize: { xs: 28, md: 40 }, fontWeight: 600, letterSpacing: '-0.04em', lineHeight: 1.1 }}>
                {info.name}
              </Typography>
              <Typography sx={{ fontSize: { xs: 15, md: 17 }, opacity: 0.7, mt: 0.5 }}>{info.englishName}</Typography>
            </Box>
          </Box>
          <Box component="ul" aria-label={tr('역할', 'Roles')} sx={{ listStyle: 'none', m: 0, p: 0, mt: 3, display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
            {info.roles.map((r, i) => (
              <Box
                component="li"
                key={r}
                sx={{ fontSize: 13, fontWeight: 600, px: 1.5, py: 0.6, borderRadius: '8px', bgcolor: i === 0 ? '#fff' : 'transparent', color: i === 0 ? tokens.navy : '#fff', border: i === 0 ? 'none' : '1px solid rgba(255,255,255,0.28)' }}
              >
                {r}
              </Box>
            ))}
          </Box>
        </Box>
        <Box sx={{ position: 'relative', minWidth: 0 }}>
          <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 1.25, '& svg': { fontSize: 19, opacity: 0.75, mt: '3px', flexShrink: 0 } }}>
            {info.affiliations.map((a) => (
              <Box component="li" key={a} sx={{ display: 'flex', gap: 1.25, fontSize: { xs: 15, md: 16.5 }, opacity: 0.88 }}>
                <WorkOutlineRoundedIcon />
                {a}
              </Box>
            ))}
          </Box>
          <Box
            sx={{
              mt: 3.5,
              '& .MuiButton-root': { color: '#fff' },
              '& .MuiIconButton-root': { color: '#fff', borderColor: 'rgba(255,255,255,0.2) !important' },
              '& > div > div': { borderColor: 'rgba(255,255,255,0.32) !important' },
              '& .MuiButton-outlined': { borderColor: 'rgba(255,255,255,0.32)' },
            }}
          >
            <ContactActions info={info} />
          </Box>
        </Box>
      </Box>
    </motion.aside>
  )
})

/** 첫 화면 기술 줄 — 분야가 아닌 실제로 쓰는 "도구"만 (skills 데이터에 있을 때만 표시) */
export const HERO_TECH_IDS = ['python', 'pytorch', 'openai-api', 'react', 'nextjs', 'supabase']

/** 첫 화면 대표 솔루션 수 계산 등에 쓰는 '공개' 프로젝트 */
export const publishedProjects = (projects: ProjectItem[]) => projects.filter((p) => p.isPublished !== false)

/** 직접 설계·개발한 AI 솔루션 수 — 소프트웨어 영역이면서 연구 단계를 지난(개발 중·운영 중·완료) 공개 프로젝트 */
export function countSolutions(projects: ProjectItem[]): number {
  return projects.filter((p) => p.isPublished !== false && p.domains.includes('software') && p.status !== '연구 중').length
}

/** 기업 고객용 상담 메일 (제목을 미리 채운다) */
const consultMailto = (email: string) => `mailto:${email}?subject=${encodeURIComponent(tr('AI 도입 상담 문의', 'AI adoption inquiry'))}`

/** 첫 화면 대표 솔루션 카드 — 개발 결과물을 첫 화면 바로 아래에서 보여 준다 */
function FeaturedSolution({ project, onOpen }: { project: ProjectItem; onOpen: (id: string) => void }) {
  const cover = project.images[0]
  return (
    <Box
      component="article"
      aria-labelledby="hero-featured-title"
      sx={{
        mt: { xs: 5, md: 7 },
        textAlign: 'left',
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.1fr) minmax(0, 1fr)' },
        gap: { xs: 2.5, md: 4 },
        alignItems: 'center',
        p: { xs: 2, md: 2.5 },
        borderRadius: '16px',
        bgcolor: tokens.mist,
        border: `1px solid ${tokens.line}`,
        color: tokens.navy,
      }}
    >
      <ButtonBase
        onClick={() => onOpen(project.id)}
        aria-label={tr(`${project.title} 자세히 보기`, `View ${project.title} details`)}
        data-cursor={tr('열기', 'Open')}
        sx={{ display: 'block', width: '100%', borderRadius: '10px', overflow: 'hidden', color: '#fff', '&:hover img': { transform: 'scale(1.03)' } }}
      >
        {cover ? (
          <Box component="img" src={cover.src} alt={cover.caption || project.title} loading="lazy" decoding="async" sx={{ display: 'block', width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', transition: 'transform .6s cubic-bezier(.22,1,.36,1)' }} />
        ) : (
          // 화면 캡처가 올라오기 전까지의 표지 — 실제 화면처럼 보이지 않게 이름과 기술만
          <Box
            sx={{
              aspectRatio: '16 / 9',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              p: { xs: 2, md: 3 },
              bgcolor: tokens.navy,
              backgroundImage: 'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1.2px), radial-gradient(90% 80% at 100% 100%, rgba(91,91,214,0.5), transparent 60%)',
              backgroundSize: '22px 22px, 100% 100%',
            }}
          >
            <Typography className="mono" sx={{ fontSize: 12, opacity: 0.6, textAlign: 'left' }}>
              {project.subtitle}
            </Typography>
            <Box sx={{ textAlign: 'left' }}>
              <Typography sx={{ fontSize: { xs: 26, md: 36 }, fontWeight: 600, letterSpacing: '-0.04em', lineHeight: 1.1 }}>{project.title}</Typography>
              <Typography className="mono" sx={{ fontSize: 11.5, opacity: 0.65, mt: 1 }}>
                {project.techStack.slice(0, 4).join(' · ')}
              </Typography>
            </Box>
          </Box>
        )}
      </ButtonBase>
      <Box sx={{ minWidth: 0, px: { xs: 0.5, md: 0 }, pb: { xs: 0.5, md: 0 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <Typography className="mono" sx={{ fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: tokens.muted }}>
            {tr('대표 솔루션', 'Featured solution')}
          </Typography>
          <StatusChip status={project.status} />
        </Box>
        <Typography id="hero-featured-title" component="h2" sx={{ fontSize: { xs: 24, md: 30 }, fontWeight: 600, letterSpacing: '-0.035em', mt: 1.25, lineHeight: 1.2 }}>
          {project.title}
        </Typography>
        <Typography sx={{ fontSize: { xs: 15.5, md: 16.5 }, color: tokens.ink2, mt: 1, lineHeight: 1.65 }}>{project.summary}</Typography>
        {project.features.length > 0 && (
          <Box component="ul" aria-label={tr('핵심 기능', 'Key features')} sx={{ m: 0, mt: 1.5, pl: 2.25, display: 'grid', gap: 0.4, fontSize: 14.5, color: tokens.ink2, '& li::marker': { color: tokens.accent } }}>
            {project.features.slice(0, 3).map((f) => (
              <li key={f}>{f}</li>
            ))}
          </Box>
        )}
        <Button onClick={() => onOpen(project.id)} endIcon={<NorthEastRoundedIcon />} sx={{ mt: 2, px: 0, color: tokens.navy, fontWeight: 600, '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' } }}>
          {tr('기능과 구조 자세히 보기', 'See how it works')}
        </Button>
      </Box>
    </Box>
  )
}

interface HeroProps {
  info: BasicInfo
  showProfile: boolean
  /** Home 에 노출된 성과 지표 — 연차(Years) 지표만 첫 화면 근거 줄에 쓴다 */
  metrics: Metric[]
  tech: Skill[]
  /** Home 에 프로젝트 섹션이 있으면 그 위치로 스크롤, 없으면 About Me 프로젝트로 */
  projectsOnHome: boolean
  /** 첫 화면 대표 솔루션 (Home 대표 프로젝트 중 첫 번째). 없으면 카드를 숨긴다 */
  featured: ProjectItem | null
  /** 직접 개발한 AI 솔루션 수 (근거 줄) */
  solutionCount: number
  /** 공개 프로젝트 전체 — 4단계 그래픽에서 단계별 프로젝트로 보여 준다 */
  projects: ProjectItem[]
  onOpenProject: (id: string) => void
  /** 전문 영역 네트워크 (About Me 의 domains / domainLinks) */
  domains: Domain[]
  links: DomainLink[]
  /** 편집 모드 — 네트워크 움직임을 멈춘다 */
  still?: boolean
}

/**
 * Home 첫 화면 (주 방문자: 기업 고객)
 * 사진·이름·직함 → 대형 메시지 → 소개 → 근거(경력·자격·개발 실적) → 상담 CTA → 기술 줄 → 대표 솔루션 → (아래) 프로필 패널
 */
export default memo(function HomeHero({ info, showProfile, metrics, tech, projectsOnHome, featured, solutionCount, projects, onOpenProject, domains, links, still = false }: HeroProps) {
  const [highlight, setHighlight] = useState<DomainId | null>(null)
  const navigate = useNavigate()
  const [copied, setCopied] = useState(false)
  const reduce = useReducedMotion()
  const { mobile, tablet, desktop, twoCol, tiny } = useHeroLayout()
  const headRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: headRef, offset: ['start 15%', 'end start'] })
  const headOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.25])
  const headY = useTransform(scrollYProgress, [0, 1], [0, -36])
  const headScale = useTransform(scrollYProgress, [0, 1], [1, 0.96])
  const degree = topDegree(info.education)
  const doctorate = degree.includes('박사') ? degree.replace(/^.*?(\S+ 박사)$/, '$1') : /ph\.?\s?d/i.test(degree) ? degree.replace(/,.*$/, '') : ''
  const eyebrow = [info.name, info.roles[0], doctorate].filter(Boolean).join(' · ')
  const proof = [
    ...metrics.filter((m) => /year/i.test(m.caption ?? '')).slice(0, 2).map((m) => ({ key: m.id, strong: m.value.trim().endsWith('+') ? tr(`${m.value.trim().slice(0, -1)}년 이상`, `${m.value.trim()} years`) : tr(`${m.value}년`, `${m.value} years`), text: m.label })),
    ...(info.qualifications[0] ? [{ key: 'q', strong: info.qualifications[0].replace(/\s*\(.*\)$/, ''), text: '' }] : []),
    // 개발 근거 — 컨설팅 근거만 있던 줄에 실제로 만든 솔루션 수를 더한다
    ...(solutionCount > 0 ? [{ key: 'dev', strong: tr(`AI 솔루션 ${solutionCount}종`, `${solutionCount} AI solution${solutionCount > 1 ? 's' : ''}`), text: tr('직접 설계·개발', 'designed & built') }] : []),
  ]
  const email = info.email.trim()
  const goNext = () => {
    const el = document.getElementById('home-process')
    el?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
  }
  const goProjects = () => {
    if (!projectsOnHome) return navigate('/about?section=projects')
    const el = document.getElementById('home-projects')
    el?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
    el?.focus({ preventScroll: true })
  }
  // 메일 앱이 없는 PC 에서는 mailto 가 아무 반응 없어 보인다 → 주소도 함께 복사해 알려 준다
  const onConsult = () => {
    void navigator.clipboard?.writeText(email).then(() => setCopied(true), () => {})
  }
  // 헤드라인 키워드([[경영]], [[AI]] …) → 같은 이름의 영역 노드를 네트워크에서 강조
  const onKeyword = (k: string | null) => {
    if (!k) return setHighlight(null)
    const q = k.toLowerCase()
    const d = domains.find((x) => [x.ko, x.label, x.id].some((n) => n && (n.toLowerCase() === q || n.toLowerCase().includes(q) || q.includes(n.toLowerCase()))))
    setHighlight(d?.id ?? null)
  }
  return (
    <Box>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: twoCol ? 'minmax(0, 1.05fr) minmax(0, 1fr)' : '1fr',
          // 데스크톱은 여유 있게, 태블릿은 조금 좁게, 모바일은 세로로 쌓이므로 위아래 간격
          gap: desktop ? 7 : tablet ? (twoCol ? 4 : 6) : 5,
          alignItems: 'center',
        }}
      >
      <Box sx={{ textAlign: 'left', minWidth: 0 }}>
        <Reveal>
          <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25 }}>
            {info.photo ? (
              <Box component="img" src={info.photo} alt={tr(`${info.name} 프로필 사진`, `Profile photo of ${info.name}`)} sx={{ width: { xs: 44, md: 52 }, height: { xs: 44, md: 52 }, borderRadius: '50%', objectFit: 'cover', objectPosition: 'center top', border: `1px solid ${tokens.line}`, flexShrink: 0 }} />
            ) : (
              <Box component="span" aria-hidden sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: tokens.accent, display: 'inline-block', flexShrink: 0 }} />
            )}
            <Typography component="p" sx={{ fontSize: { xs: 13.5, md: 15 }, fontWeight: 600, letterSpacing: '-0.01em', color: tokens.ink2, textAlign: 'left' }}>
              {eyebrow}
            </Typography>
          </Box>
        </Reveal>
        <motion.div ref={headRef} style={reduce ? undefined : { opacity: headOpacity, y: headY, scale: headScale, transformOrigin: 'left top' }}>
        <Typography
          id="home-title"
          component="h1"
          sx={{
            // 데스크톱 h1 크기 → 태블릿 중간 → 모바일은 h2 크기로. 화면 폭에 맞춰 부드럽게(clamp)
            fontSize: desktop ? 'clamp(52px, 4.1vw, 60px)' : tablet ? 'clamp(40px, 4.8vw, 50px)' : tiny ? 28 : 'clamp(30px, 8.4vw, 36px)',
            fontWeight: 600,
            letterSpacing: mobile ? '-0.04em' : '-0.05em',
            lineHeight: mobile ? 1.25 : 1.15,
            mt: mobile ? 2 : 2.5,
            textWrap: 'balance',
            color: tokens.navy,
          }}
        >
          <RiseText text={info.tagline} delay={0.05} onKeyword={domains.length ? onKeyword : undefined} />
        </Typography>
        <Reveal delay={0.35}>
          <Typography sx={{ fontSize: desktop ? 18 : tablet ? 17 : tiny ? 15 : 16, color: tokens.ink2, mt: mobile ? 2 : 3, maxWidth: tablet && !twoCol ? 680 : 620, lineHeight: mobile ? 1.7 : 1.75 }}>{info.intro}</Typography>
        </Reveal>
        </motion.div>
        {proof.length > 0 && (
          <Reveal delay={0.4}>
            <Box component="ul" aria-label={tr('핵심 경력', 'Key experience')} sx={{ listStyle: 'none', m: 0, p: 0, mt: 3, display: 'flex', flexWrap: 'wrap', columnGap: { xs: 2, md: 2.5 }, rowGap: 1 }}>
              {proof.map((p) => (
                // 줄이 바뀌어도 줄 앞에 구분점이 남지 않도록, 구분점 대신 항목마다 작은 네이비 사각 표시
                <Box component="li" key={p.key} sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75, fontSize: { xs: 15, md: 15.5 }, color: tokens.ink2, '&::before': { content: '""', width: 5, height: 5, borderRadius: '1px', bgcolor: tokens.indigo, alignSelf: 'center', mr: 0.25 } }}>
                  <Box component="strong" sx={{ fontWeight: 700, color: tokens.navy }}>{p.strong}</Box>
                  {p.text}
                </Box>
              ))}
            </Box>
          </Reveal>
        )}
        <Reveal delay={0.46}>
          {/* 데스크톱·태블릿: 가로 / 모바일: 세로 전체 너비 */}
          <Box
            sx={{
              display: mobile ? 'grid' : 'flex',
              gridTemplateColumns: '1fr',
              flexWrap: 'wrap',
              gap: mobile ? 1.25 : 1.5,
              mt: mobile ? 3.5 : 4,
              ...ARROW_HOVER,
              ...(mobile && { '& > span, & .MuiButton-root': { width: '100%' }, '& .MuiButton-root': { minHeight: 52, justifyContent: 'center' } }),
            }}
          >
            {isValidEmail(email) ? (
              <Magnetic>
                <Button href={consultMailto(email)} onClick={onConsult} variant="contained" size="large" startIcon={<MailOutlineRoundedIcon />} endIcon={<ArrowForwardRoundedIcon className="cta-arrow" />} data-cursor={tr('메일 쓰기', 'Write')} sx={PRIMARY_SHINE}>
                  {tr('AI 도입 상담하기', 'Talk about AI for your business')}
                </Button>
              </Magnetic>
            ) : (
              isHttpUrl(info.linkedin) && (
                <Magnetic>
                  <Button href={info.linkedin} target="_blank" rel="noopener noreferrer" variant="contained" size="large" endIcon={<ArrowForwardRoundedIcon className="cta-arrow" />} sx={PRIMARY_SHINE}>
                    {tr('AI 도입 상담하기 (LinkedIn)', 'Talk about AI (LinkedIn)')}
                  </Button>
                </Magnetic>
              )
            )}
            <Magnetic>
              <Button onClick={goProjects} variant="outlined" size="large" endIcon={<ArrowDownwardRoundedIcon className="cta-arrow-down" />} data-cursor={tr('사례 보기', 'View')}>
                {tr('프로젝트 보기', 'View projects')}
              </Button>
            </Magnetic>
          </Box>
          {/* 3순위: 이력서·About + 소셜 아이콘 (값이 있는 것만) */}
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: mobile ? 1 : 1.5, rowGap: 1, mt: mobile ? 1.5 : 2, '& > .MuiButton-root': { minHeight: 44, px: 1.25 } }}>
            {isHttpUrl(info.resumeUrl ?? '') && (
              <Button href={info.resumeUrl ?? ''} target="_blank" rel="noopener noreferrer" startIcon={<FileDownloadOutlinedIcon />} sx={{ ml: mobile ? 0 : -1.25, color: tokens.navy, fontWeight: 600, '&:hover': { bgcolor: tokens.navySoft } }}>
                {tr('이력서 (PDF)', 'Résumé (PDF)')}
              </Button>
            )}
            <Button component={RouterLink} to="/about" endIcon={<ArrowForwardRoundedIcon className="cta-arrow" />} sx={{ ml: isHttpUrl(info.resumeUrl ?? '') || mobile ? 0 : -1.25, color: tokens.muted, ...ARROW_HOVER, '&:hover': { color: tokens.navy, bgcolor: 'transparent' } }}>
              {tr('About Me 자세히 보기', 'More about me')}
            </Button>
            {(isHttpUrl(info.linkedin) || isHttpUrl(info.github ?? '')) && (
              <Box component="ul" aria-label={tr('소셜 링크', 'Social links')} sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', gap: 1.25, ml: tablet && !twoCol ? 'auto' : 0, width: mobile ? '100%' : 'auto', mt: mobile ? 0.5 : 0 }}>
                {isHttpUrl(info.linkedin) && (
                  <li>
                    <Tooltip title={tr('LinkedIn (새 탭)', 'LinkedIn (new tab)')}>
                      <IconButton href={info.linkedin} target="_blank" rel="noopener noreferrer" aria-label={tr('LinkedIn 프로필 (새 탭에서 열림)', 'LinkedIn profile (opens in a new tab)')} sx={SOCIAL_SX}>
                        <LinkedInIcon />
                      </IconButton>
                    </Tooltip>
                  </li>
                )}
                {isHttpUrl(info.github ?? '') && (
                  <li>
                    <Tooltip title={tr('GitHub (새 탭)', 'GitHub (new tab)')}>
                      <IconButton href={info.github ?? ''} target="_blank" rel="noopener noreferrer" aria-label={tr('GitHub 프로필 (새 탭에서 열림)', 'GitHub profile (opens in a new tab)')} sx={SOCIAL_SX}>
                        <GitHubIcon />
                      </IconButton>
                    </Tooltip>
                  </li>
                )}
              </Box>
            )}
          </Box>
        </Reveal>
      </Box>
      {/* 오른쪽: 전문 영역 네트워크 */}
      <Reveal delay={0.25}>
        {/* 세로로 쌓이는 태블릿에서는 네트워크가 화면을 다 차지하지 않게 폭을 제한 */}
        <Box sx={{ maxWidth: tablet && !twoCol ? 620 : 'none', mx: 'auto' }}>
          <HeroNetwork domains={domains} links={links} projects={projects} onOpenProject={onOpenProject} highlight={highlight} still={still} />
        </Box>
      </Reveal>
      </Box>
      {/* 스크롤 유도 — 누르면 다음 구역(일하는 방식)으로 부드럽게 */}
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: mobile ? 3 : desktop ? 6 : 5 }}>
        <ButtonBase
          onClick={goNext}
          aria-label={tr('다음 구역으로 이동: 일하는 방식', 'Scroll to the next section: how I work')}
          sx={{
            flexDirection: 'column',
            gap: 0.5,
            px: 2,
            py: 1,
            borderRadius: '10px',
            color: tokens.muted,
            transition: 'color .2s',
            '&:hover, &.Mui-focusVisible': { color: tokens.navy },
            '& .cue-arrow': { animation: 'cue-bob 1.8s ease-in-out infinite' },
            '@keyframes cue-bob': { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(6px)' } },
            '@media (prefers-reduced-motion: reduce)': { '& .cue-arrow': { animation: 'none' } },
          }}
        >
          <Typography component="span" className="mono" sx={{ fontSize: 11.5, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
            {tr('아래로 스크롤', 'Scroll')}
          </Typography>
          <Box className="cue-arrow" aria-hidden sx={{ width: 34, height: 34, borderRadius: '50%', border: `1px solid ${tokens.lineStrong}`, display: 'grid', placeItems: 'center' }}>
            <KeyboardArrowDownRoundedIcon sx={{ fontSize: 22 }} />
          </Box>
        </ButtonBase>
      </Box>
      <Box id="home-process" sx={{ textAlign: 'center', scrollMarginTop: 80 }}>
        {/* 스크롤리텔링은 화면에 붙는(sticky) 패널이라 Reveal 로 감싸지 않는다 — 등장 연출은 ProcessLine 이 직접 */}
        <ProcessLine info={info} projects={projects} tech={tech} onOpenProject={onOpenProject} still={still} />
        <Reveal delay={0.1}>
          {!showProfile && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
              <ContactActions info={info} />
            </Box>
          )}
        </Reveal>
        {featured && (
          <Reveal delay={0.1}>
            <FeaturedSolution project={featured} onOpen={onOpenProject} />
          </Reveal>
        )}
      </Box>
      {showProfile && (
        <Box sx={{ mt: { xs: 5, md: 7 } }}>
          <ProfilePanel info={info} />
        </Box>
      )}
      <Snackbar open={copied} autoHideDuration={4000} onClose={() => setCopied(false)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} message={tr(`메일 앱이 열리지 않으면 이 주소로 보내 주세요: ${email} (복사됨)`, `If your mail app doesn't open, write to ${email} (copied)`)} />
    </Box>
  )
})
