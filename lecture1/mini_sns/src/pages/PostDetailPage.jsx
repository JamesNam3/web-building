import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Avatar from '../components/Avatar'
import CommentSection from '../components/CommentSection'
import ImageCredit from '../components/ImageCredit'
import LikeButton from '../components/LikeButton'
import { useAuth } from '../context/AuthContext'
import { CATEGORIES, CATEGORY_EMOJI, formatDate, isEdited, petEmoji, timeAgo } from '../lib/constants'
import { supabase } from '../lib/supabase'

export default function PostDetailPage() {
  const { id } = useParams()
  const postId = Number(id)
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [post, setPost] = useState(undefined)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ title: '', caption: '', category: '자랑' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')

  useEffect(() => {
    let cancelled = false
    setPost(undefined)
    supabase
      .from('posts_feed')
      .select('*')
      .eq('id', postId)
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelled) setPost(data ?? null)
      })
    return () => {
      cancelled = true
    }
  }, [postId])

  if (post === undefined) return <p className="loading">🐾 불러오는 중...</p>
  if (post === null) {
    return (
      <div className="card empty">
        <p className="empty-emoji">🙈</p>
        <p>게시물을 찾을 수 없어요.</p>
        <Link to="/" className="btn btn-primary">피드로 가기</Link>
      </div>
    )
  }

  const isOwner = profile?.id === post.user_id

  function startEdit() {
    setForm({ title: post.title ?? '', caption: post.caption, category: post.category })
    setError('')
    setEditing(true)
  }

  async function saveEdit(e) {
    e.preventDefault()
    if (!form.caption.trim()) return setError('내용을 입력해 주세요.')
    setBusy(true)
    const changes = { title: form.title.trim() || null, caption: form.caption.trim(), category: form.category }
    const { data, error: err } = await supabase
      .from('posts')
      .update(changes)
      .eq('id', post.id)
      .select('updated_at')
      .single()
    setBusy(false)
    if (err) return setError(err.message)
    setPost({ ...post, ...changes, updated_at: data.updated_at })
    setEditing(false)
  }

  async function remove() {
    if (!confirm('게시물을 삭제할까요? 댓글도 함께 삭제돼요.')) return
    const { error: err } = await supabase.from('posts').delete().eq('id', post.id)
    if (err) return alert(err.message)
    navigate('/', { replace: true })
  }

  async function share() {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: post.title || '멍냥라운지', text: post.caption.slice(0, 60), url })
      } else {
        await navigator.clipboard.writeText(url)
        setToast('링크를 복사했어요! 📋')
        setTimeout(() => setToast(''), 2000)
      }
    } catch {
      /* 공유 창을 닫은 경우 */
    }
  }

  return (
    <article className="card detail">
      <div className="detail-media">
        <img src={post.image_url} alt={post.title || post.caption.slice(0, 40)} />
      </div>

      <div className="detail-side">
        <div className="post-head">
          <Link to={`/u/${post.username}`} className="author">
            <Avatar user={post} size={42} />
            <span className="author-text">
              <strong>{post.display_name}</strong>
              <span className="muted small">
                @{post.username}
                {post.pet_name && ` · ${petEmoji(post.pet_type)} ${post.pet_name}`}
              </span>
            </span>
          </Link>
          <span className="tag">{CATEGORY_EMOJI[post.category]} {post.category}</span>
        </div>

        {editing ? (
          <form className="form" onSubmit={saveEdit}>
            <div className="chips">
              {CATEGORIES.map((c) => (
                <button
                  type="button"
                  key={c}
                  className={`chip${form.category === c ? ' active' : ''}`}
                  onClick={() => setForm({ ...form, category: c })}
                >
                  {CATEGORY_EMOJI[c]} {c}
                </button>
              ))}
            </div>
            <label className="field">
              <span>제목 (선택)</span>
              <input value={form.title} maxLength={100} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </label>
            <label className="field">
              <span>내용</span>
              <textarea rows={6} value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} />
            </label>
            {error && <p className="error">{error}</p>}
            <div className="row-end">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>취소</button>
              <button className="btn btn-primary btn-sm" disabled={busy}>{busy ? '저장 중...' : '저장'}</button>
            </div>
          </form>
        ) : (
          <div className="detail-content">
            {post.title && <h1 className="detail-title">{post.title}</h1>}
            <p className="caption pre-wrap">{post.caption}</p>
            <p className="muted small" title={formatDate(post.created_at)}>
              {timeAgo(post.created_at)}
              {isEdited(post) && ` · 수정됨 (${timeAgo(post.updated_at)})`}
            </p>
            <ImageCredit url={post.image_url} author={post.image_author} />
          </div>
        )}

        <div className="post-actions detail-actions">
          <LikeButton postId={post.id} count={post.likes_count} large />
          <button className="btn btn-ghost btn-sm" onClick={share}>🔗 공유</button>
          {isOwner && !editing && (
            <>
              <button className="btn btn-ghost btn-sm" onClick={startEdit}>✏️ 수정</button>
              <button className="btn btn-danger btn-sm" onClick={remove}>삭제</button>
            </>
          )}
        </div>
        {toast && <p className="toast">{toast}</p>}

        <CommentSection postId={post.id} />
      </div>
    </article>
  )
}
