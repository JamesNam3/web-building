import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { timeAgo } from '../lib/constants'
import { supabase } from '../lib/supabase'
import Avatar from './Avatar'

const COMMENT_COLUMNS =
  'id, content, created_at, user_id, users(username, display_name, profile_image_url, pet_type)'

export default function CommentSection({ postId, onCountChange }) {
  const { profile } = useAuth()
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    supabase
      .from('comments')
      .select(COMMENT_COLUMNS)
      .eq('post_id', postId)
      .order('created_at', { ascending: true })
      .then(({ data, error: err }) => {
        if (cancelled) return
        if (err) setError(err.message)
        setComments(data ?? [])
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [postId])

  function update(next) {
    setComments(next)
    onCountChange?.(next.length)
  }

  async function submit(e) {
    e.preventDefault()
    const content = text.trim()
    if (!content || !profile) return
    setBusy(true)
    setError('')
    const { data, error: err } = await supabase
      .from('comments')
      .insert({ content, user_id: profile.id, post_id: postId })
      .select(COMMENT_COLUMNS)
      .single()
    setBusy(false)
    if (err) return setError(err.message)
    update([...comments, data])
    setText('')
  }

  async function remove(id) {
    if (!confirm('댓글을 삭제할까요?')) return
    const { error: err } = await supabase.from('comments').delete().eq('id', id)
    if (err) return alert(err.message)
    update(comments.filter((c) => c.id !== id))
  }

  return (
    <section className="comments">
      <h3>댓글 {comments.length}</h3>
      {loading ? (
        <p className="muted small">불러오는 중...</p>
      ) : comments.length === 0 ? (
        <p className="muted small">첫 댓글을 남겨 주세요 🐾</p>
      ) : (
        <ul className="comment-list">
          {comments.map((c) => (
            <li key={c.id} className="comment">
              <Link to={`/u/${c.users?.username}`}>
                <Avatar user={c.users} size={32} />
              </Link>
              <div className="comment-main">
                <p>
                  <Link to={`/u/${c.users?.username}`} className="caption-user">{c.users?.username}</Link>
                  {c.content}
                </p>
                <span className="muted small">
                  {timeAgo(c.created_at)}
                  {profile?.id === c.user_id && (
                    <button className="link-btn" onClick={() => remove(c.id)}>삭제</button>
                  )}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}

      {profile ? (
        <form className="comment-form" onSubmit={submit}>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="댓글 달기..."
            maxLength={500}
            aria-label="댓글 내용"
          />
          <button className="btn btn-primary btn-sm" disabled={busy || !text.trim()}>게시</button>
        </form>
      ) : (
        <p className="muted small">
          <Link to="/login" className="text-link">로그인</Link>하고 댓글을 남겨 보세요.
        </p>
      )}
      {error && <p className="error">{error}</p>}
    </section>
  )
}
