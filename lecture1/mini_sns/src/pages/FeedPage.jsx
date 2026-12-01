import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import PostCard from '../components/PostCard'
import { useAuth } from '../context/AuthContext'
import { CATEGORIES, CATEGORY_EMOJI, PAGE_SIZE, timeAgo } from '../lib/constants'
import { supabase } from '../lib/supabase'

const VIEW_KEY = 'mini_sns:view'

function readView() {
  try {
    return localStorage.getItem(VIEW_KEY) === 'list' ? 'list' : 'feed'
  } catch {
    return 'feed'
  }
}

export default function FeedPage() {
  const { user } = useAuth()
  const [category, setCategory] = useState('전체')
  const [sort, setSort] = useState('latest')
  const [view, setView] = useState(readView)
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [hasMore, setHasMore] = useState(false)
  const [error, setError] = useState('')
  const reqRef = useRef(0)

  const load = useCallback(
    async (from) => {
      const req = ++reqRef.current
      setLoading(true)
      setError('')
      let q = supabase.from('posts_feed').select('*')
      if (category !== '전체') q = q.eq('category', category)
      if (sort === 'popular') q = q.order('likes_count', { ascending: false })
      q = q.order('created_at', { ascending: false }).order('id', { ascending: false })
      const { data, error: err } = await q.range(from, from + PAGE_SIZE - 1)
      if (req !== reqRef.current) return
      setLoading(false)
      if (err) return setError(err.message)
      setPosts((prev) => (from === 0 ? data : [...prev, ...data]))
      setHasMore(data.length === PAGE_SIZE)
    },
    [category, sort],
  )

  useEffect(() => {
    setPosts([])
    load(0)
  }, [load])

  function changeView(v) {
    setView(v)
    try {
      localStorage.setItem(VIEW_KEY, v)
    } catch {
      /* noop */
    }
  }

  return (
    <div className={view === 'feed' ? 'feed-wrap' : 'list-wrap'}>
      {!user && (
        <section className="card hero">
          <h1>우리 아이 자랑하러 오세요 🐶🐱</h1>
          <p className="muted">멍냥라운지는 반려동물 사진과 이야기를 나누는 SNS예요.</p>
          <div className="hero-actions">
            <Link to="/signup" className="btn btn-primary">회원가입</Link>
            <Link to="/login" className="btn btn-ghost">로그인</Link>
          </div>
        </section>
      )}

      <div className="feed-toolbar">
        <div className="chips" role="tablist" aria-label="카테고리">
          {['전체', ...CATEGORIES].map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={category === c}
              className={`chip${category === c ? ' active' : ''}`}
              onClick={() => setCategory(c)}
            >
              {c === '전체' ? '🐾 전체' : `${CATEGORY_EMOJI[c]} ${c}`}
            </button>
          ))}
        </div>
        <div className="toolbar-right">
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="정렬">
            <option value="latest">최신순</option>
            <option value="popular">인기순</option>
          </select>
          <div className="segmented" role="group" aria-label="보기 방식">
            <button className={view === 'feed' ? 'on' : ''} onClick={() => changeView('feed')}>피드</button>
            <button className={view === 'list' ? 'on' : ''} onClick={() => changeView('list')}>목록</button>
          </div>
        </div>
      </div>

      {error && <p className="error">게시물을 불러오지 못했어요: {error}</p>}

      {!loading && posts.length === 0 && !error ? (
        <div className="card empty">
          <p className="empty-emoji">🐾</p>
          <p>아직 게시물이 없어요.</p>
          {user && <Link to="/new" className="btn btn-primary">첫 게시물 올리기</Link>}
        </div>
      ) : view === 'feed' ? (
        <div className="feed">
          {posts.map((p) => <PostCard key={p.id} post={p} />)}
        </div>
      ) : (
        <ul className="card board">
          {posts.map((p) => (
            <li key={p.id}>
              <Link to={`/posts/${p.id}`} className="board-row">
                <img src={p.image_url} alt="" className="board-thumb" loading="lazy" />
                <div className="board-main">
                  <span className="board-title ellipsis">
                    <span className="tag tag-sm">{p.category}</span>
                    {p.title || p.caption}
                  </span>
                  <span className="muted small">
                    @{p.username} · {timeAgo(p.created_at)}
                  </span>
                </div>
                <span className="board-stats small">
                  ❤️ {p.likes_count}
                  <br />
                  💬 {p.comments_count}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {loading && <p className="loading">🐾 불러오는 중...</p>}
      {!loading && hasMore && (
        <button className="btn btn-ghost btn-block more-btn" onClick={() => load(posts.length)}>
          더 보기
        </button>
      )}
    </div>
  )
}
