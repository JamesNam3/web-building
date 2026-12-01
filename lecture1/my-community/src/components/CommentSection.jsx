import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { timeAgo } from '../lib/constants'
import { supabase } from '../lib/supabase'
import PawButton from './PawButton'
import PetBadge from './PetBadge'

export default function CommentSection({ postId, onCountChange }) {
  const { profile } = useAuth()
  const [comments, setComments] = useState([])
  const [likedIds, setLikedIds] = useState(new Set())
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const { data, error: err } = await supabase
      .from('comments_with_stats')
      .select('*')
      .eq('post_id', postId)
      .order('created_at', { ascending: true })
    if (err) return setError(err.message)
    setComments(data)
    onCountChange?.(data.length)
    const ids = data.map((c) => c.id)
    if (ids.length && profile) {
      const { data: likes } = await supabase
        .from('comment_likes')
        .select('comment_id')
        .eq('user_id', profile.id)
        .in('comment_id', ids)
      setLikedIds(new Set((likes ?? []).map((l) => l.comment_id)))
    }
  }, [postId, profile, onCountChange])

  useEffect(() => {
    load()
  }, [load])

  async function submit(e) {
    e.preventDefault()
    const content = text.trim()
    if (!content) return
    setBusy(true)
    setError('')
    const { error: err } = await supabase.from('comments').insert({ post_id: postId, content })
    setBusy(false)
    if (err) return setError(err.message)
    setText('')
    load()
  }

  async function remove(id) {
    if (!confirm('댓글을 삭제할까요?')) return
    const { error: err } = await supabase.from('comments').delete().eq('id', id)
    if (err) return setError(err.message)
    load()
  }

  async function toggleLike(c) {
    const liked = likedIds.has(c.id)
    // 화면 먼저 반영 (낙관적 업데이트)
    setLikedIds((prev) => {
      const next = new Set(prev)
      if (liked) next.delete(c.id)
      else next.add(c.id)
      return next
    })
    setComments((prev) =>
      prev.map((x) => (x.id === c.id ? { ...x, like_count: x.like_count + (liked ? -1 : 1) } : x)),
    )
    const { error: err } = liked
      ? await supabase.from('comment_likes').delete().eq('comment_id', c.id).eq('user_id', profile.id)
      : await supabase.from('comment_likes').insert({ comment_id: c.id })
    if (err) {
      setError(err.message)
      load()
    }
  }

  return (
    <section className="card comments">
      <h2 className="section-title">💬 댓글 {comments.length}</h2>

      <form className="comment-form" onSubmit={submit}>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="따뜻한 댓글을 남겨주세요 🐾"
          maxLength={1000}
          rows={2}
        />
        <button className="btn btn-primary" disabled={busy || !text.trim()}>등록</button>
      </form>
      {error && <p className="error">{error}</p>}

      <ul className="comment-list">
        {comments.map((c) => (
          <li key={c.id} className="comment">
            <div className="comment-head">
              <strong>{c.author_name}</strong>
              <PetBadge pet={c} />
              <span className="muted small">{timeAgo(c.created_at)}</span>
            </div>
            <p className="comment-body">{c.content}</p>
            <div className="comment-actions">
              <PawButton size="sm" liked={likedIds.has(c.id)} count={c.like_count} onClick={() => toggleLike(c)} />
              {c.user_id === profile?.id && (
                <button className="link-btn" onClick={() => remove(c.id)}>삭제</button>
              )}
            </div>
          </li>
        ))}
        {comments.length === 0 && <li className="empty small">아직 댓글이 없어요. 첫 댓글을 남겨보세요!</li>}
      </ul>
    </section>
  )
}
