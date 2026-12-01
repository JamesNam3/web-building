import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Avatar from '../components/Avatar'
import { useAuth } from '../context/AuthContext'
import { formatDate, petEmoji } from '../lib/constants'
import { USER_PUBLIC_COLUMNS, supabase } from '../lib/supabase'

export default function ProfilePage() {
  const { username } = useParams()
  const { profile: me } = useAuth()
  const [user, setUser] = useState(undefined)
  const [posts, setPosts] = useState([])

  useEffect(() => {
    let cancelled = false
    setUser(undefined)
    setPosts([])
    ;(async () => {
      const { data: u } = await supabase
        .from('users')
        .select(USER_PUBLIC_COLUMNS)
        .eq('username', username.toLowerCase())
        .maybeSingle()
      if (cancelled) return
      setUser(u ?? null)
      if (!u) return
      const { data: p } = await supabase
        .from('posts_feed')
        .select('id, title, caption, image_url, likes_count, comments_count')
        .eq('user_id', u.id)
        .order('created_at', { ascending: false })
      if (!cancelled) setPosts(p ?? [])
    })()
    return () => {
      cancelled = true
    }
  }, [username])

  if (user === undefined) return <p className="loading">🐾 불러오는 중...</p>
  if (user === null) {
    return (
      <div className="card empty">
        <p className="empty-emoji">🙈</p>
        <p>@{username} 사용자를 찾을 수 없어요.</p>
        <Link to="/" className="btn btn-primary">피드로 가기</Link>
      </div>
    )
  }

  const isMe = me?.id === user.id
  const totalLikes = posts.reduce((sum, p) => sum + p.likes_count, 0)

  return (
    <div className="profile">
      <section className="card profile-head">
        <Avatar user={user} size={112} />
        <div className="profile-info">
          <div className="profile-name-row">
            <h1>{user.display_name}</h1>
            {isMe && <Link to="/settings" className="btn btn-ghost btn-sm">프로필 편집</Link>}
          </div>
          <p className="muted">@{user.username}</p>
          <ul className="stats">
            <li><b>{posts.length}</b> 게시물</li>
            <li><b>{totalLikes}</b> 받은 좋아요</li>
          </ul>
          {user.bio && <p className="pre-wrap">{user.bio}</p>}
          {user.pet_name && (
            <p className="pet-badge">
              {petEmoji(user.pet_type)} {user.pet_name}
              {user.pet_type && ` · ${user.pet_type}`}
              {user.pet_age != null && ` · ${user.pet_age}살`}
            </p>
          )}
          <p className="muted small">{formatDate(user.created_at)} 가입</p>
        </div>
      </section>

      {posts.length === 0 ? (
        <div className="card empty">
          <p className="empty-emoji">📷</p>
          <p>아직 게시물이 없어요.</p>
          {isMe && <Link to="/new" className="btn btn-primary">첫 게시물 올리기</Link>}
        </div>
      ) : (
        <div className="profile-grid">
          {posts.map((p) => (
            <Link key={p.id} to={`/posts/${p.id}`} className="grid-item" title={p.title || p.caption}>
              <img src={p.image_url} alt={p.title || p.caption.slice(0, 40)} loading="lazy" />
              <span className="grid-overlay">❤️ {p.likes_count} &nbsp; 💬 {p.comments_count}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
