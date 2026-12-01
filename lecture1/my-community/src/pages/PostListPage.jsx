import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import PostCard from '../components/PostCard'
import TopPosts from '../components/TopPosts'
import { CATEGORIES } from '../lib/constants'
import { supabase } from '../lib/supabase'

export default function PostListPage() {
  const [params, setParams] = useSearchParams()
  const category = params.get('category') ?? ''
  const [posts, setPosts] = useState([])
  const [top, setTop] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    async function load() {
      setLoading(true)
      let query = supabase.from('posts_with_stats').select('*').order('created_at', { ascending: false }).limit(60)
      if (category) query = query.eq('category', category)
      const { data, error: err } = await query
      if (!alive) return
      if (err) setError(err.message)
      else setPosts(data)
      setLoading(false)
    }
    load()
    return () => {
      alive = false
    }
  }, [category])

  useEffect(() => {
    supabase
      .from('posts_with_stats')
      .select('id, title, image_url, author_name, week_like_count')
      .gt('week_like_count', 0)
      .order('week_like_count', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(3)
      .then(({ data }) => setTop(data ?? []))
  }, [])

  const selectCategory = (c) => setParams(c ? { category: c } : {})

  return (
    <>
      <TopPosts posts={top} />

      <nav className="filters" aria-label="카테고리">
        <button className={`chip ${!category ? 'active' : ''}`} onClick={() => selectCategory('')}>전체</button>
        {CATEGORIES.map((c) => (
          <button key={c} className={`chip ${category === c ? 'active' : ''}`} onClick={() => selectCategory(c)}>
            #{c}
          </button>
        ))}
      </nav>

      {error && <p className="error">{error}</p>}
      {loading ? (
        <div className="loading">🐾 불러오는 중...</div>
      ) : posts.length === 0 ? (
        <div className="card empty-state">
          <p>아직 게시물이 없어요 🐾</p>
          <Link to="/new" className="btn btn-primary">첫 번째 자랑 올리기</Link>
        </div>
      ) : (
        <div className="post-grid">
          {posts.map((p) => <PostCard key={p.id} post={p} />)}
        </div>
      )}
    </>
  )
}
