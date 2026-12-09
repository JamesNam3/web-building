import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { MotionConfig } from 'motion/react'
import theme from './theme'
import { PortfolioProvider } from './context/PortfolioContext'
import { basenameOf, LangProvider, useHashLang } from './i18n'
import App from './App'
import './index.css'

// GitHub Pages 처럼 서버 라우팅이 없는 곳에서도 새로고침이 되도록 HashRouter 사용 (my-portfolio 와 동일)
// MotionConfig reducedMotion="user": OS 의 '동작 줄이기' 설정을 따르면 이동·확대 애니메이션을 끈다
// 언어(#/en …)가 바뀌면 key 로 라우터와 데이터를 새로 만든다 → 언어별 데이터가 섞이지 않는다
function Root() {
  const lang = useHashLang()
  return (
    <LangProvider lang={lang}>
      <HashRouter key={lang} basename={basenameOf(lang)}>
        <PortfolioProvider lang={lang}>
          <App />
        </PortfolioProvider>
      </HashRouter>
    </LangProvider>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <MotionConfig reducedMotion="user">
        <Root />
      </MotionConfig>
    </ThemeProvider>
  </StrictMode>,
)
