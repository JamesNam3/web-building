import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import EditBar from './components/edit/EditBar'
import NavBar from './components/layout/NavBar'
import { useAboutMe } from './context/AboutMeContext'
import Alert from '@mui/material/Alert'
import AboutPage from './pages/AboutPage'
import AdminPage from './pages/AdminPage'
import HomePage from './pages/HomePage'
import { tokens } from './theme'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  const { data, editMode, sync, syncError, reloadRemote } = useAboutMe()
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <ScrollToTop />
      <NavBar />
      {editMode && sync === 'error' && (
        <Alert severity="error" action={<Box component="button" type="button" onClick={() => void reloadRemote()} sx={{ border: 0, bgcolor: 'transparent', font: 'inherit', fontWeight: 700, cursor: 'pointer' }}>다시 시도</Box>}>
          {syncError} 지금 보이는 내용은 이 브라우저에 남아 있던 사본이에요.
        </Alert>
      )}
      <Box component="main" id="main" tabIndex={-1} sx={{ flex: 1, outline: 'none' }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Box>
      <Box component="footer" sx={{ borderTop: `1px solid ${tokens.line}`, mt: 10 }}>
        <Container maxWidth="lg" sx={{ py: 4, display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
          <Typography className="mono" sx={{ fontSize: 12.5, color: tokens.muted }}>
            © {new Date().getFullYear()} {data.basicInfo.englishName} · {data.basicInfo.name}
          </Typography>
          <Typography className="mono" sx={{ fontSize: 12.5, color: tokens.muted }}>
            {data.basicInfo.roles[0]}
          </Typography>
        </Container>
      </Box>
      {editMode && <EditBar />}
    </Box>
  )
}
