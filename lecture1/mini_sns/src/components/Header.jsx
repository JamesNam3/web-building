import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Avatar from './Avatar'

export default function Header() {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()

  async function logout() {
    await signOut()
    navigate('/')
  }

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="logo">🐾 멍냥라운지</Link>
        <nav className="nav">
          <NavLink to="/" end className="nav-link">홈</NavLink>
          {user && profile ? (
            <>
              <Link to="/new" className="btn btn-primary btn-sm">＋ 새 게시물</Link>
              <Link to={`/u/${profile.username}`} className="nav-me" title="내 프로필">
                <Avatar user={profile} size={34} />
                <span className="nav-me-name">@{profile.username}</span>
              </Link>
              <button className="btn btn-ghost btn-sm" onClick={logout}>로그아웃</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">로그인</Link>
              <Link to="/signup" className="btn btn-primary btn-sm">회원가입</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
