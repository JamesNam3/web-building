import { Navigate, Route, Routes } from 'react-router-dom'
import Header from './components/Header'
import { useAuth } from './context/AuthContext'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import LoginPage from './pages/LoginPage'
import NewPostPage from './pages/NewPostPage'
import PostDetailPage from './pages/PostDetailPage'
import PostListPage from './pages/PostListPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import SignupPage from './pages/SignupPage'

function RequireAuth({ children }) {
  const { user, profile, loading, recovery, signOut } = useAuth()
  if (loading) return <div className="loading">🐾 불러오는 중...</div>
  if (!user) return <Navigate to="/login" replace />
  // 비밀번호 재설정 링크로 들어온 사용자는 새 비밀번호를 정할 때까지 재설정 화면에 머문다
  if (recovery) return <Navigate to="/reset-password" replace />
  if (!profile) {
    return (
      <div className="loading">
        <p>회원 정보를 찾을 수 없어요.</p>
        <button className="btn btn-ghost" onClick={signOut}>다시 로그인</button>
      </div>
    )
  }
  return (
    <>
      <Header />
      <main className="container">{children}</main>
    </>
  )
}

function GuestOnly({ children }) {
  const { user, loading, recovery } = useAuth()
  if (loading) return <div className="loading">🐾 불러오는 중...</div>
  if (user) return <Navigate to={recovery ? '/reset-password' : '/'} replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
      <Route path="/signup" element={<GuestOnly><SignupPage /></GuestOnly>} />
      <Route path="/forgot-password" element={<GuestOnly><ForgotPasswordPage /></GuestOnly>} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/" element={<RequireAuth><PostListPage /></RequireAuth>} />
      <Route path="/new" element={<RequireAuth><NewPostPage /></RequireAuth>} />
      <Route path="/posts/:id" element={<RequireAuth><PostDetailPage /></RequireAuth>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
