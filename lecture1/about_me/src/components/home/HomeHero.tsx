import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined'
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined'
import WorkOutlineRoundedIcon from '@mui/icons-material/WorkOutlineRounded'
import { motion, useReducedMotion } from 'motion/react'
import { memo } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import type { BasicInfo } from '../../data/types'
import { tokens } from '../../theme'
import ContactActions from '../about/ContactActions'
import { initialsOf } from '../about/ProfileHero'
import TiltAvatar from '../about/TiltAvatar'
import Reveal from '../common/Reveal'
import Magnetic from '../fx/Magnetic'
import RiseText from '../fx/RiseText'

/** 학력 중 가장 높은 학위(박사 → 석사 → 학사)를 짧게 */
function topDegree(education: string[]) {
  return education.find((e) => e.includes('박사')) ?? education.find((e) => e.includes('석사')) ?? education[education.length - 1] ?? ''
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
      aria-label="프로필"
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
          <Box component="ul" aria-label="역할" sx={{ listStyle: 'none', m: 0, p: 0, mt: 3, display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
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

/** Home 첫 화면 — 가운데 정렬 대형 메시지 + 전문 분야 + 검은 프로필 패널 */
export default memo(function HomeHero({ info, showProfile }: { info: BasicInfo; showProfile: boolean }) {
  return (
    <Box>
      <Box sx={{ textAlign: 'center', maxWidth: 1040, mx: 'auto' }}>
        <Reveal>
          <Typography component="p" sx={{ fontSize: { xs: 12.5, md: 14 }, fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', color: tokens.muted, display: 'inline-flex', alignItems: 'center', gap: 1 }}>
            <Box component="span" aria-hidden sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: tokens.accent, display: 'inline-block' }} />
            {info.headline}
          </Typography>
        </Reveal>
        <Typography
          id="home-title"
          component="h1"
          sx={{ fontSize: { xs: 36, sm: 52, md: 72 }, fontWeight: 600, letterSpacing: '-0.05em', lineHeight: { xs: 1.18, md: 1.1 }, mt: { xs: 2.5, md: 3 }, textWrap: 'balance' }}
        >
          <RiseText text={info.tagline} delay={0.05} />
        </Typography>
        <Reveal delay={0.35}>
          <Typography sx={{ fontSize: { xs: 16.5, md: 19 }, color: tokens.ink2, mt: { xs: 2.5, md: 3.5 }, maxWidth: 720, mx: 'auto', lineHeight: 1.75 }}>{info.intro}</Typography>
        </Reveal>
        <Reveal delay={0.42}>
          <Box component="ul" aria-label="전문 분야" sx={{ listStyle: 'none', m: 0, p: 0, mt: 3.5, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 0.75 }}>
            {info.specialties.map((s) => (
              <li key={s}>
                <Chip label={s} sx={{ bgcolor: tokens.surfaceSunken, fontWeight: 500, fontSize: 13.5, height: 34, px: 0.5 }} />
              </li>
            ))}
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1.5, mt: 4.5 }}>
            <Magnetic>
              <Button component={RouterLink} to="/about" variant="contained" size="large" endIcon={<ArrowForwardRoundedIcon />}>
                About Me
              </Button>
            </Magnetic>
            <Magnetic>
              <Button component={RouterLink} to="/about?section=projects" variant="outlined" size="large">
                연구·개발 활동
              </Button>
            </Magnetic>
          </Box>
          {!showProfile && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2.5 }}>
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
