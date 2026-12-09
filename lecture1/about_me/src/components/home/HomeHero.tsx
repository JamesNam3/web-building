import { tr } from '../../i18n'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined'
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined'
import WorkOutlineRoundedIcon from '@mui/icons-material/WorkOutlineRounded'
import { motion, useReducedMotion } from 'motion/react'
import { memo } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded'
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded'
import { isHttpUrl, isValidEmail } from '../../lib/image'
import SkillIcon from '../skills/SkillIcon'
import type { BasicInfo, Metric, Skill } from '../../data/types'
import { tokens } from '../../theme'
import ContactActions from '../about/ContactActions'
import { initialsOf } from '../about/ProfileHero'
import TiltAvatar from '../about/TiltAvatar'
import Reveal from '../common/Reveal'
import Magnetic from '../fx/Magnetic'
import RiseText from '../fx/RiseText'

/** 학력 중 가장 높은 학위(박사 → 석사 → 학사)를 짧게 */
function topDegree(education: string[]) {
  return education.find((e) => e.includes('박사') || /ph\.?\s?d/i.test(e)) ?? education.find((e) => e.includes('석사') || /master|mba/i.test(e)) ?? education[education.length - 1] ?? ''
}

/** 프로필 패널 — Cuberto 의 검은 미디어 카드처럼 넓고 어두운 면. 값은 모두 About Me basicInfo 에서 */
const ProfilePanel = memo(function ProfilePanel({ info }: { info: BasicInfo }) {
  const reduce = useReducedMotion()
  const credentials = [
    { icon: <SchoolOutlinedIcon />, text: topDegree(info.education) },
    ...info.qualifications.map((q) => ({ icon: <VerifiedOutlinedIcon />, text: q })),
  ].filter((c) => c.text)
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
          bgcolor: tokens.dark,
          color: '#fff',
          borderRadius: { xs: 5, md: 6 },
          p: { xs: 3, sm: 4, md: 6 },
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) minmax(0, 1fr)' },
          gap: { xs: 4, md: 6 },
          alignItems: 'center',
          // 은은한 보랏빛 동심원 — Cuberto 서비스 카드의 그라데이션 모티프
          '&::before': {
            content: '""',
            position: 'absolute',
            right: { xs: '-40%', md: '-12%' },
            bottom: '-55%',
            width: { xs: 520, md: 760 },
            aspectRatio: '1',
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(110,104,170,0.55) 0 22%, rgba(80,76,140,0.35) 22% 34%, rgba(60,58,110,0.22) 34% 46%, rgba(40,40,80,0.12) 46% 58%, transparent 58%)',
            pointerEvents: 'none',
          },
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
                sx={{ fontSize: 13, fontWeight: 600, px: 1.5, py: 0.6, borderRadius: 999, bgcolor: i === 0 ? '#fff' : 'transparent', color: i === 0 ? tokens.ink : '#fff', border: i === 0 ? 'none' : '1px solid rgba(255,255,255,0.28)' }}
              >
                {r}
              </Box>
            ))}
          </Box>
        </Box>
        <Box sx={{ position: 'relative', minWidth: 0 }}>
          <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 1.25, '& svg': { fontSize: 19, opacity: 0.75, mt: '3px', flexShrink: 0 } }}>
            {credentials.map((c) => (
              <Box component="li" key={c.text} sx={{ display: 'flex', gap: 1.25, fontSize: { xs: 15.5, md: 17 }, fontWeight: 500 }}>
                {c.icon}
                {c.text}
              </Box>
            ))}
            {info.affiliations.map((a) => (
              <Box component="li" key={a} sx={{ display: 'flex', gap: 1.25, fontSize: { xs: 15, md: 16 }, opacity: 0.82 }}>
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

/** 첫 화면 기술 줄에 보일 스킬 (실제 프로젝트에 쓰는 기술 — skills 데이터에 있을 때만 표시) */
export const HERO_TECH_IDS = ['python', 'pytorch', 'large-language-models', 'react', 'nextjs', 'supabase']

interface HeroProps {
  info: BasicInfo
  showProfile: boolean
  /** Home 에 노출된 성과 지표 — 연차(Years) 지표만 첫 화면 근거 줄에 쓴다 */
  metrics: Metric[]
  tech: Skill[]
  /** Home 에 프로젝트 섹션이 있으면 그 위치로 스크롤, 없으면 About Me 프로젝트로 */
  projectsOnHome: boolean
}

/** Home 첫 화면 — 이름·직함 + 대형 메시지 + 핵심 근거 + 행동 버튼 + 기술 줄, 그 아래 검은 프로필 패널 */
export default memo(function HomeHero({ info, showProfile, metrics, tech, projectsOnHome }: HeroProps) {
  const navigate = useNavigate()
  const degree = topDegree(info.education)
  const doctorate = degree.includes('박사') ? degree.replace(/^.*?(\S+ 박사)$/, '$1') : /ph\.?\s?d/i.test(degree) ? degree.replace(/,.*$/, '') : ''
  const eyebrow = [info.name, info.roles[0], doctorate].filter(Boolean).join(' · ')
  const proof = [
    ...metrics.filter((m) => /year/i.test(m.caption ?? '')).slice(0, 2).map((m) => ({ key: m.id, strong: m.value.trim().endsWith('+') ? tr(`${m.value.trim().slice(0, -1)}년 이상`, `${m.value.trim()} years`) : tr(`${m.value}년`, `${m.value} years`), text: m.label })),
    ...(info.qualifications[0] ? [{ key: 'q', strong: info.qualifications[0].replace(/\s*\(.*\)$/, ''), text: '' }] : []),
  ]
  const email = info.email.trim()
  const goProjects = () => {
    if (!projectsOnHome) return navigate('/about?section=projects')
    const el = document.getElementById('home-projects')
    el?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
    el?.focus({ preventScroll: true })
  }
  return (
    <Box>
      <Box sx={{ textAlign: 'center', maxWidth: 1040, mx: 'auto' }}>
        <Reveal>
          <Typography component="p" sx={{ fontSize: { xs: 13.5, md: 15 }, fontWeight: 600, letterSpacing: '-0.01em', color: tokens.ink2, display: 'inline-flex', alignItems: 'center', gap: 1 }}>
            <Box component="span" aria-hidden sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: tokens.accent, display: 'inline-block', flexShrink: 0 }} />
            {eyebrow}
          </Typography>
        </Reveal>
        <Typography
          id="home-title"
          component="h1"
          sx={{ fontSize: { xs: 34, sm: 50, md: 68 }, fontWeight: 600, letterSpacing: '-0.05em', lineHeight: { xs: 1.2, md: 1.12 }, mt: { xs: 2, md: 2.5 }, textWrap: 'balance' }}
        >
          <RiseText text={info.tagline} delay={0.05} />
        </Typography>
        <Reveal delay={0.35}>
          <Typography sx={{ fontSize: { xs: 16.5, md: 19 }, color: tokens.ink2, mt: { xs: 2.5, md: 3 }, maxWidth: 720, mx: 'auto', lineHeight: 1.75 }}>{info.intro}</Typography>
        </Reveal>
        {proof.length > 0 && (
          <Reveal delay={0.4}>
            <Box component="ul" aria-label={tr('핵심 경력', 'Key experience')} sx={{ listStyle: 'none', m: 0, p: 0, mt: 3, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: { xs: 2, md: 3.5 }, rowGap: 1 }}>
              {proof.map((p, i) => (
                <Box component="li" key={p.key} sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75, fontSize: { xs: 15, md: 16.5 }, color: tokens.ink2, '&::before': i > 0 ? { content: '"·"', color: tokens.lineStrong, mr: 2.5, display: { xs: 'none', sm: 'inline' } } : undefined }}>
                  <Box component="strong" sx={{ fontWeight: 700, color: tokens.ink }}>{p.strong}</Box>
                  {p.text}
                </Box>
              ))}
            </Box>
          </Reveal>
        )}
        <Reveal delay={0.46}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1.5, mt: 4 }}>
            <Magnetic>
              <Button onClick={goProjects} variant="contained" size="large" endIcon={<ArrowDownwardRoundedIcon />}>
                {tr('프로젝트 보기', 'View projects')}
              </Button>
            </Magnetic>
            {isValidEmail(email) ? (
              <Magnetic>
                <Button href={`mailto:${email}`} variant="outlined" size="large" startIcon={<MailOutlineRoundedIcon />}>
                  {tr('연락하기', 'Contact me')}
                </Button>
              </Magnetic>
            ) : (
              isHttpUrl(info.linkedin) && (
                <Magnetic>
                  <Button href={info.linkedin} target="_blank" rel="noopener noreferrer" variant="outlined" size="large">
                    {tr('연락하기 (LinkedIn)', 'Contact me (LinkedIn)')}
                  </Button>
                </Magnetic>
              )
            )}
          </Box>
          <Button component={RouterLink} to="/about" endIcon={<ArrowForwardRoundedIcon />} sx={{ mt: 1.5, color: tokens.muted, '&:hover': { color: tokens.ink, bgcolor: 'transparent' } }}>
            {tr('About Me 자세히 보기', 'More about me')}
          </Button>
          {tech.length > 0 && (
            <Box sx={{ mt: { xs: 3.5, md: 4.5 } }}>
              <Typography component="p" sx={{ fontSize: 12.5, fontWeight: 500, letterSpacing: '0.06em', textTransform: 'uppercase', color: tokens.muted }}>
                {tr('주로 쓰는 기술', 'Tools I use most')}
              </Typography>
              <Box component="ul" aria-label={tr('주로 쓰는 기술', 'Tools I use most')} sx={{ listStyle: 'none', m: 0, p: 0, mt: 1.25, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 0.75 }}>
                {tech.map((t) => (
                  <li key={t.id}>
                    <Box
                      component={RouterLink}
                      to={`/about?section=skills&skill=${encodeURIComponent(t.id)}`}
                      aria-label={tr(`${t.name} 상세 보기`, `View ${t.name} details`)}
                      sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, minHeight: 40, pl: 0.5, pr: 1.75, borderRadius: 999, border: `1px solid ${tokens.line}`, color: tokens.ink, textDecoration: 'none', fontSize: 14, fontWeight: 500, transition: 'border-color .2s, background-color .2s', '&:hover': { borderColor: tokens.ink, bgcolor: tokens.surfaceSunken } }}
                    >
                      <SkillIcon icon={t.icon} name={t.name} color={tokens.ink} size={30} />
                      {t.name}
                    </Box>
                  </li>
                ))}
              </Box>
            </Box>
          )}
          {!showProfile && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
              <ContactActions info={info} />
            </Box>
          )}
        </Reveal>
      </Box>
      {showProfile && (
        <Box sx={{ mt: { xs: 6, md: 9 } }}>
          <ProfilePanel info={info} />
        </Box>
      )}
    </Box>
  )
})
