import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Header from './components/Header'
import { useAuth } from './context/AuthContext'
import { hasUnsplash } from './lib/images'
import FeedPage from './pages/FeedPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import LoginPage from './pages/LoginPage'
import NewPostPage from './pages/NewPostPage'
import PostDetailPage from './pages/PostDetailPage'
import ProfilePage from './pages/ProfilePage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import SettingsPage from './pages/SettingsPage'
import SignupPage from './pages/SignupPage'

function RequireAuth({ children }) {
  const { user, profile, loading, signOut } = useAuth()
  const location = useLocation()
  if (loading) return <p className="loading">🐾 불러오는 중...</p>
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (!profile) {
    return (
      <div className="card empty">
        <p>회원 정보를 찾을 수 없어요.</p>
        <button className="btn btn-ghost" onClick={signOut}>다시 로그인</button>
      </div>
    )
  }
  return children
}

function GuestOnly({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <p className="loading">🐾 불러오는 중...</p>
  if (user) return <Navigate to="/" replace />
  return children
}

// 비밀번호 재설정 링크로 들어온 사용자는 새 비밀번호를 정할 때까지 재설정 화면에 머문다
function RecoveryGate({ children }) {
  const { user, recovery } = useAuth()
  const location = useLocation()
  if (recovery && user && location.pathname !== '/reset-password') return <Navigate to="/reset-password" replace />
  return children
}

export default function App() {
  return (
    <>
      <Header />
      <main className="container">
        <RecoveryGate>
          <Routes>
            <Route path="/" element={<FeedPage />} />
            <Route path="/posts/:id" element={<PostDetailPage />} />
            <Route path="/u/:username" element={<ProfilePage />} />
            <Route path="/new" element={<RequireAuth><NewPostPage /></RequireAuth>} />
            <Route path="/settings" element={<RequireAuth><SettingsPage /></RequireAuth>} />
            <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
            <Route path="/signup" element={<GuestOnly><SignupPage /></GuestOnly>} />
            <Route path="/forgot-password" element={<GuestOnly><ForgotPasswordPage /></GuestOnly>} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </RecoveryGate>
      </main>
      <footer className="footer muted small">
        🐾 멍냥라운지 · 이미지 출처 {hasUnsplash ? 'Unsplash' : 'dog.ceo · The Cat API'}
      </footer>
    </>
  )
}
