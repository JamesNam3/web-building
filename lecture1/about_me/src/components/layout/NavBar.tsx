import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import { NavLink, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useAboutMe } from '../../context/AboutMeContext'
import { tokens } from '../../theme'

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Me' },
]

export default function NavBar() {
  const { data, editMode } = useAboutMe()
  const { pathname } = useLocation()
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
        bgcolor: scrolled ? 'rgba(247,245,240,0.86)' : tokens.bg,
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
        본문 바로가기
      </Box>
      <Container maxWidth="lg" sx={{ height: 64, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box component={NavLink} to="/" sx={{ display: 'flex', alignItems: 'center', gap: 1, color: tokens.ink, textDecoration: 'none', mr: 'auto' }}>
          <Box aria-hidden sx={{ width: 10, height: 10, borderRadius: '2px', bgcolor: tokens.accent }} />
          <Typography className="mono" sx={{ fontWeight: 600, fontSize: 15 }}>
            {data.basicInfo.englishName || data.basicInfo.name}
          </Typography>
        </Box>
        {editMode && <Chip label="편집 중" size="small" sx={{ bgcolor: tokens.accentSoft, fontWeight: 700, display: { xs: 'none', sm: 'flex' } }} />}
        <Box component="nav" aria-label="주요 메뉴" sx={{ display: 'flex', gap: 0.5 }}>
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
                  px: 1.5,
                  py: 1,
                  fontSize: 15,
                  fontWeight: 600,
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
                    height: 2,
                    bgcolor: tokens.accent,
                    transform: active ? 'scaleX(1)' : 'scaleX(0)',
                    transition: 'transform .25s',
                  },
                }}
              >
                {l.label}
              </Box>
            )
          })}
        </Box>
      </Container>
    </Box>
  )
}
