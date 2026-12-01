import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import PetBadge from './PetBadge'

export default function Header() {
  const { profile, signOut } = useAuth()
  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="logo">
          🐾 멍냥라운지 <span className="logo-en">MeongNyang Lounge</span>
        </Link>
        <div className="header-right">
          {profile && (
            <span className="header-user">
              <strong>{profile.name}</strong>
              <PetBadge pet={profile} />
            </span>
          )}
          <Link to="/new" className="btn btn-primary btn-sm">✏️ 글쓰기</Link>
          <button className="btn btn-ghost btn-sm" onClick={signOut}>로그아웃</button>
        </div>
      </div>
    </header>
  )
}
