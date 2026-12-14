import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Container from '@mui/material/Container'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded'
import { NavLink, useLocation } from 'react-router-dom'
import { switchLangHref, useLang, useTr } from '../../i18n'
import { useEffect, useState } from 'react'
import { useAboutMe } from '../../context/AboutMeContext'
import { tokens } from '../../theme'
import { isValidEmail } from '../../lib/image'
import Magnetic from '../fx/Magnetic'
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react'

/** 헤더 아래 얇은 읽기 진행 바 (오렌지 시그널) — 장식이므로 보조기기에는 숨긴다 */
function ScrollProgress() {
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const smooth = useSpring(scrollYProgress, { stiffness: 220, damping: 40, mass: 0.3 })
  return (
    <motion.div
      aria-hidden
      style={{ position: 'absolute', left: 0, right: 0, bottom: -1, height: 2, background: tokens.accent, transformOrigin: '0 50%', scaleX: reduce ? scrollYProgress : smooth, pointerEvents: 'none' }}
    />
  )
}

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Me' },
]

export default function NavBar() {
  const { data, editMode } = useAboutMe()
  const { pathname, search } = useLocation()
  const lang = useLang()
  const tr = useTr()
  const other = lang === 'en' ? 'ko' : 'en'
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <Box
      component="header"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 1100,
        bgcolor: scrolled ? 'rgba(255,255,255,0.86)' : tokens.bg,
        backdropFilter: scrolled ? 'saturate(140%) blur(10px)' : 'none',
        borderBottom: `1px solid ${scrolled ? tokens.line : 'transparent'}`,
        transition: 'border-color .2s, background-color .2s',
      }}
    >
      <Box
        component="a"
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
        sx={{
          position: 'absolute',
          left: 12,
          top: -48,
          bgcolor: tokens.ink,
          color: tokens.bg,
          px: 2,
          py: 1,
          borderRadius: 1,
          zIndex: 2,
          '&:focus': { top: 12 },
        }}
      >
        {tr('본문 바로가기', 'Skip to content')}
      </Box>
      <Container maxWidth="lg" sx={{ height: { xs: 64, md: 80 }, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box component={NavLink} to="/" sx={{ display: 'flex', alignItems: 'center', gap: 1, minHeight: 44, color: tokens.ink, textDecoration: 'none', mr: 'auto', minWidth: 0 }}>
          <Box aria-hidden sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: tokens.accent }} />
          <Typography sx={{ fontWeight: 600, fontSize: { xs: 18, sm: 19, md: 21 }, letterSpacing: '-0.04em', textTransform: 'lowercase', whiteSpace: 'nowrap' }}>
            {data.basicInfo.englishName || data.basicInfo.name}
          </Typography>
        </Box>
        {editMode && <Chip label={lang === 'en' ? '편집 중 · 영문' : '편집 중'} size="small" sx={{ bgcolor: tokens.accentSoft, fontWeight: 700, display: { xs: 'none', sm: 'flex' } }} />}
        <Box component="nav" aria-label={tr('주요 메뉴', 'Main menu')} sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0, md: 1.5 } }}>
          {LINKS.map((l) => {
            const active = l.to === '/' ? pathname === '/' : pathname.startsWith(l.to)
            return (
              <Box
                key={l.to}
                component={NavLink}
                to={l.to}
                aria-current={active ? 'page' : undefined}
                sx={{
                  position: 'relative',
                  // 로고가 홈 링크 역할을 하므로, 아주 좁은 화면(375px 미만)에서는 Home 글자를 숨겨 자리를 만든다
                  display: l.to === '/' ? 'none' : 'inline-flex',
                  '@media (min-width:375px)': { display: 'inline-flex' },
                  alignItems: 'center',
                  minHeight: 44,
                  px: { xs: 0.875, md: 1.5 },
                  whiteSpace: 'nowrap',
                  py: 1,
                  fontSize: { xs: 15, md: 17 },
                  fontWeight: 500,
                  textDecoration: 'none',
                  color: active ? tokens.ink : tokens.muted,
                  borderRadius: 1,
                  '&:hover': { color: tokens.ink },
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    left: 12,
                    right: 12,
                    bottom: 2,
                    height: '1px',
                    bgcolor: tokens.ink,
                    transformOrigin: 'left',
                    transform: active ? 'scaleX(1)' : 'scaleX(0)',
                    transition: 'transform .35s cubic-bezier(.22,1,.36,1)',
                  },
                  '&:hover::after': {
                    transform: 'scaleX(1)',
                  },
                }}
              >
                {l.label}
              </Box>
            )
          })}
          <Box
            component="a"
            href={switchLangHref(other, pathname, search)}
            hrefLang={other}
            lang={other}
            aria-label={other === 'en' ? 'English version' : '한국어 버전'}
            title={other === 'en' ? 'English version' : '한국어 버전'}
            sx={{
              ml: { xs: 0.25, md: 0.5 },
              px: { xs: 1, md: 1.25 },
              whiteSpace: 'nowrap',
              flexShrink: 0,
              py: 0.5,
              fontSize: { xs: 13, md: 14 },
              fontWeight: 600,
              letterSpacing: '0.04em',
              color: tokens.ink,
              textDecoration: 'none',
              border: `1px solid ${tokens.lineStrong}`,
              borderRadius: 999,
              transition: 'background-color .2s, color .2s',
              '&:hover': { bgcolor: tokens.navy, color: tokens.bg },
              // 모바일에서는 EN 원형 버튼을 44px 로 (손가락으로 누르기 쉽게, 옆 메일 버튼과 같은 크기)
              '@media (max-width:599.98px)': { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 44, minHeight: 44, px: 0, py: 0 },
            }}
          >
            <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{other === 'en' ? 'English' : '한국어'}</Box>
            <Box component="span" aria-hidden sx={{ display: { xs: 'inline', sm: 'none' } }}>{other === 'en' ? 'EN' : 'KO'}</Box>
          </Box>
          {isValidEmail(data.basicInfo.email) && (
            <Magnetic strength={0.2}>
              <Button href={`mailto:${data.basicInfo.email}`} variant="contained" sx={{ ml: 1, display: { xs: 'none', sm: 'inline-flex' }, px: 3, py: 1.25, fontSize: 16, fontWeight: 600 }}>
                Contact
              </Button>
            </Magnetic>
          )}
          {/* 모바일: 글자 버튼 대신 메일 아이콘 (항상 연락할 수 있게) */}
          {isValidEmail(data.basicInfo.email) && (
            <IconButton
              href={`mailto:${data.basicInfo.email}`}
              aria-label={tr('이메일로 연락하기', 'Contact by email')}
              sx={{ display: { xs: 'inline-flex', sm: 'none' }, width: 44, height: 44, ml: 0.75, bgcolor: tokens.navy, color: '#fff', '&:hover': { bgcolor: '#1B2A57' } }}
            >
              <MailOutlineRoundedIcon sx={{ fontSize: 20 }} />
            </IconButton>
          )}
        </Box>
      </Container>
      <ScrollProgress />
    </Box>
  )
}
