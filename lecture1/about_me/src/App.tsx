import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import EditBar from './components/edit/EditBar'
import NavBar from './components/layout/NavBar'
import CustomCursor from './components/fx/CustomCursor'
import { useAboutMe } from './context/AboutMeContext'
import Alert from '@mui/material/Alert'
import AboutPage from './pages/AboutPage'
import AdminPage from './pages/AdminPage'
import HomePage from './pages/HomePage'
import { tokens } from './theme'
import { langFromHash, useLang, useTr, type Lang } from './i18n'

const TITLES: Record<Lang, Record<string, string>> = {
  ko: {
    '/': 'James Nam · AX/DX Consultant',
    '/about': 'About Me · James Nam (남성휘)',
    '/admin': '관리자 · James Nam',
  },
  en: {
    '/': 'James Nam · AX/DX Consultant',
    '/about': 'About Me · James Nam',
    '/admin': 'Admin (English) · James Nam',
  },
}

/** 알 수 없는 주소는 첫 화면으로. 단, 언어가 바뀌는 중(#/en ↔ #/)이면 아무것도 하지 않는다 (main.tsx 가 라우터를 새로 만든다) */
function Fallback() {
  const lang = useLang()
  if (langFromHash() !== lang) return null
  return <Navigate to="/" replace />
}

function ScrollToTop() {
  const { pathname } = useLocation()
  const lang = useLang()
  useEffect(() => {
    window.scrollTo(0, 0)
    // 페이지별 제목 + 관리자 화면은 검색엔진 색인 제외
    document.title = TITLES[lang][pathname] ?? TITLES[lang]['/']
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]')
    if (pathname === '/admin') {
      if (!robots) {
        robots = document.createElement('meta')
        robots.name = 'robots'
        document.head.appendChild(robots)
      }
      robots.content = 'noindex, nofollow'
    } else robots?.remove()
  }, [pathname, lang])
  return null
}

export default function App() {
  const { data, editMode, sync, syncError, reloadRemote, remoteChanged } = useAboutMe()
  const { pathname } = useLocation()
  const tr = useTr()
  const onHome = pathname === '/'
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <ScrollToTop />
      <NavBar />
      {editMode && sync === 'error' && (
        <Alert severity="error" action={<Box component="button" type="button" onClick={() => void reloadRemote()} sx={{ border: 0, bgcolor: 'transparent', font: 'inherit', fontWeight: 700, cursor: 'pointer' }}>{tr('다시 시도', 'Retry')}</Box>}>
          {syncError} 지금 보이는 내용은 이 브라우저에 남아 있던 사본이에요.
        </Alert>
      )}
      {editMode && remoteChanged && (
        <Alert severity="warning">
          다른 기기나 탭에서 새로 저장된 내용이 있어요. 지금 저장하면 충돌로 막히니, 편집 내용을 JSON 으로 내보낸 뒤 새로고침해 최신 내용에서 다시 반영해 주세요.
        </Alert>
      )}
      <Box component="main" id="main" tabIndex={-1} sx={{ flex: 1, outline: 'none' }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<Fallback />} />
        </Routes>
      </Box>
      <Box
        component="footer"
        data-theme={onHome ? 'dark' : undefined}
        sx={onHome ? { bgcolor: tokens.dark, color: 'rgba(255,255,255,0.6)', borderTop: '1px solid rgba(255,255,255,0.12)', '& .MuiTypography-root': { color: 'inherit' } } : { borderTop: `1px solid ${tokens.line}`, mt: 10 }}
      >
        <Container maxWidth="lg" sx={{ py: 4, display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
          <Typography className="mono" sx={{ fontSize: 12.5, color: tokens.muted }}>
            © {new Date().getFullYear()} {data.basicInfo.englishName}{data.basicInfo.name && data.basicInfo.name !== data.basicInfo.englishName ? ` · ${data.basicInfo.name}` : ''}
          </Typography>
          <Typography className="mono" sx={{ fontSize: 12.5, color: tokens.muted }}>
            {data.basicInfo.roles[0]}
          </Typography>
        </Container>
      </Box>
      {editMode && <EditBar />}
      <CustomCursor />
    </Box>
  )
}
