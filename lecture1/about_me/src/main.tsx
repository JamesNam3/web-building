import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { MotionConfig } from 'motion/react'
import theme from './theme'
import { PortfolioProvider } from './context/PortfolioContext'
import App from './App'
import './index.css'

// GitHub Pages 처럼 서버 라우팅이 없는 곳에서도 새로고침이 되도록 HashRouter 사용 (my-portfolio 와 동일)
// MotionConfig reducedMotion="user": OS 의 '동작 줄이기' 설정을 따르면 이동·확대 애니메이션을 끈다
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <MotionConfig reducedMotion="user">
        <HashRouter>
          <PortfolioProvider>
            <App />
          </PortfolioProvider>
        </HashRouter>
      </MotionConfig>
    </ThemeProvider>
  </StrictMode>,
)
