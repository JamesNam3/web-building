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

/** 학력 중 가장 높은 학위(박사 → 석사 → 학사)를 짧게 */
function topDegree(education: string[]) {
  return education.find((e) => e.includes('박사')) ?? education.find((e) => e.includes('석사')) ?? education[education.length - 1] ?? ''
}

/** 프로필 카드 — 모든 값은 About Me 의 basicInfo 에서 온다 */
const ProfileCard = memo(function ProfileCard({ info }: { info: BasicInfo }) {
  const reduce = useReducedMotion()
  const credentials = [
    { icon: <SchoolOutlinedIcon />, text: topDegree(info.education) },
    ...info.qualifications.map((q) => ({ icon: <VerifiedOutlinedIcon />, text: q })),
  ].filter((c) => c.text)
  return (
    <motion.aside
      aria-label="프로필"
      initial={reduce ? false : { opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
      style={{ height: '100%' }}
    >
      <Box
        sx={{
          height: '100%',
          bgcolor: tokens.surface,
          border: `1px solid ${tokens.line}`,
          borderRadius: 4,
          p: { xs: 2.5, md: 3 },
          boxShadow: '0 1px 0 rgba(27,36,51,0.04), 0 24px 48px -32px rgba(27,36,51,0.35)',
        }}
      >
        <Box sx={{ display: 'flex', gap: 2.25, alignItems: 'center' }}>
          <TiltAvatar src={info.photo} name={info.name} initials={initialsOf(info.englishName, info.name)} size={{ xs: 88, md: 104 }} />
          <Box sx={{ minWidth: 0 }}>
            <Typography component="p" sx={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.25 }}>
              {info.name}
            </Typography>
            <Typography className="mono" sx={{ fontSize: 13, color: tokens.muted }}>
              {info.englishName}
            </Typography>
          </Box>
        </Box>
        <Box component="ul" aria-label="역할" sx={{ listStyle: 'none', m: 0, p: 0, mt: 2.5, display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
          {info.roles.map((r, i) => (
            <Box
              component="li"
              key={r}
              sx={{ fontSize: 12.5, fontWeight: 700, px: 1, py: 0.4, borderRadius: 1.25, bgcolor: i === 0 ? tokens.ink : tokens.surfaceSunken, color: i === 0 ? tokens.bg : tokens.ink2 }}
            >
              {r}
            </Box>
          ))}
        </Box>
        <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, mt: 2.25, display: 'grid', gap: 1, '& svg': { fontSize: 17, color: tokens.sageInk, mt: '2px' } }}>
          {credentials.map((c) => (
            <Box component="li" key={c.text} sx={{ display: 'flex', gap: 1, fontSize: 14.5, fontWeight: 600 }}>
              {c.icon}
              {c.text}
            </Box>
          ))}
          {info.affiliations.map((a) => (
            <Box component="li" key={a} sx={{ display: 'flex', gap: 1, fontSize: 14, color: tokens.ink2 }}>
              <WorkOutlineRoundedIcon />
              {a}
            </Box>
          ))}
        </Box>
        <Box sx={{ mt: 2.5, pt: 2.25, borderTop: `1px solid ${tokens.line}` }}>
          <ContactActions info={info} size="small" />
        </Box>
      </Box>
    </motion.aside>
  )
})

/** Home 첫 화면 — 메인 메시지 + 전문 분야 + 프로필 카드 */
export default memo(function HomeHero({ info, showProfile }: { info: BasicInfo; showProfile: boolean }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: showProfile ? 'minmax(0, 1fr) 360px' : '1fr' },
        gap: { xs: 5, md: 7 },
        alignItems: 'center',
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Reveal>
          <Typography className="mono" component="p" sx={{ fontSize: { xs: 12.5, md: 13.5 }, letterSpacing: '0.08em', textTransform: 'uppercase', color: tokens.muted, display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box component="span" aria-hidden sx={{ width: 18, height: 2, bgcolor: tokens.accent, display: 'inline-block' }} />
            {info.headline}
          </Typography>
        </Reveal>
        <Reveal delay={0.05}>
          <Typography id="home-title" component="h1" sx={{ fontSize: { xs: 34, sm: 44, md: 54 }, fontWeight: 700, letterSpacing: '-0.045em', lineHeight: 1.18, mt: 2.25, maxWidth: 760, textWrap: 'balance' }}>
            {info.tagline}
          </Typography>
        </Reveal>
        <Reveal delay={0.1}>
          <Typography sx={{ fontSize: { xs: 16.5, md: 18 }, color: tokens.ink2, mt: 2.5, maxWidth: 660, lineHeight: 1.8 }}>{info.intro}</Typography>
        </Reveal>
        <Reveal delay={0.14}>
          <Box component="ul" aria-label="전문 분야" sx={{ listStyle: 'none', m: 0, p: 0, mt: 3, display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
            {info.specialties.map((s) => (
              <li key={s}>
                <Chip label={s} variant="outlined" sx={{ borderColor: tokens.lineStrong, bgcolor: tokens.surface, fontWeight: 600, fontSize: 13.5 }} />
              </li>
            ))}
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.25, mt: 4 }}>
            <Button component={RouterLink} to="/about" variant="contained" size="large" endIcon={<ArrowForwardRoundedIcon />}>
              About Me
            </Button>
            <Button component={RouterLink} to="/about?section=projects" variant="outlined" size="large">
              연구·개발 활동
            </Button>
            {!showProfile && <ContactActions info={info} />}
          </Box>
        </Reveal>
      </Box>
      {showProfile && <ProfileCard info={info} />}
    </Box>
  )
})
