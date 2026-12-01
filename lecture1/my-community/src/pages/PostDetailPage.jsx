import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import CommentSection from '../components/CommentSection'
import PawButton from '../components/PawButton'
import PetBadge from '../components/PetBadge'
import { useAuth } from '../context/AuthContext'
import { timeAgo } from '../lib/constants'
import { IMAGE_BUCKET, supabase } from '../lib/supabase'

export default function PostDetailPage() {
  const { id } = useParams()
  const postId = Number(id)
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [post, setPost] = useState(null)
  const [liked, setLiked] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')

  useEffect(() => {
    let alive = true
    async function load() {
      setLoading(true)
      const [{ data, error: err }, { data: like }] = await Promise.all([
        supabase.from('posts_with_stats').select('*').eq('id', postId).maybeSingle(),
        supabase.from('post_likes').select('post_id').eq('post_id', postId).eq('user_id', profile.id).maybeSingle(),
      ])
      if (!alive) return
      if (err) setError(err.message)
      setPost(data)
      setLiked(!!like)
      setLoading(false)
    }
    load()
    return () => {
      alive = false
    }
  }, [postId, profile.id])

  const onCommentCount = useCallback((n) => {
    setPost((p) => (p ? { ...p, comment_count: n } : p))
  }, [])

  async function toggleLike() {
    const was = liked
    setLiked(!was)
    setPost((p) => ({ ...p, like_count: p.like_count + (was ? -1 : 1) }))
    const { error: err } = was
      ? await supabase.from('post_likes').delete().eq('post_id', postId).eq('user_id', profile.id)
      : await supabase.from('post_likes').insert({ post_id: postId })
    if (err) {
      setLiked(was)
      setPost((p) => ({ ...p, like_count: p.like_count + (was ? 1 : -1) }))
      setError(err.message)
    }
  }

  async function share() {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: post.title, text: '멍냥라운지에서 우리 아이 구경하세요 🐾', url })
      } else {
        await navigator.clipboard.writeText(url)
        flash('링크를 복사했어요! 📋')
      }
    } catch {
      /* 사용자가 공유 창을 닫은 경우 */
    }
  }

  function flash(msg) {
    setToast(msg)
    setTimeout(() => setToast(''), 2000)
  }

  async function removePost() {
    if (!confirm('게시물을 삭제할까요?')) return
    const { error: err } = await supabase.from('posts').delete().eq('id', postId)
    if (err) return setError(err.message)
    // 사진도 함께 정리
    const marker = `/object/public/${IMAGE_BUCKET}/`
    if (post.image_url?.includes(marker)) {
      await supabase.storage.from(IMAGE_BUCKET).remove([post.image_url.split(marker)[1]])
    }
    navigate('/')
  }

  if (loading) return <div className="loading">🐾 불러오는 중...</div>
  if (!post) {
    return (
      <div className="card empty-state">
        <p>{error || '게시물을 찾을 수 없어요.'}</p>
        <Link to="/" className="btn btn-primary">목록으로</Link>
      </div>
    )
  }

  return (
    <div className="detail">
      <Link to="/" className="back-link">← 목록으로</Link>

      <article className="card detail-card">
        {post.image_url && <img src={post.image_url} alt={post.title} className="detail-img" />}

        <div className="detail-body">
          <Link to={`/?category=${encodeURIComponent(post.category)}`} className="tag">#{post.category}</Link>
          <h1 className="detail-title">{post.title}</h1>

          <div className="detail-author">
            <div className="avatar">{post.author_name.slice(0, 1)}</div>
            <div>
              <div className="author-line">
                <strong>{post.author_name}</strong>
                <PetBadge pet={post} />
              </div>
              <span className="muted small">{timeAgo(post.created_at)} · 💬 {post.comment_count}</span>
            </div>
          </div>

          <p className="detail-content">{post.content}</p>

          {error && <p className="error">{error}</p>}

          <div className="detail-actions">
            <PawButton size="lg" liked={liked} count={post.like_count} onClick={toggleLike} />
            <button className="btn btn-ghost" onClick={share}>🔗 공유하기</button>
            {post.user_id === profile.id && (
              <button className="btn btn-danger-ghost" onClick={removePost}>삭제</button>
            )}
          </div>
        </div>
      </article>

      <CommentSection postId={postId} onCountChange={onCommentCount} />

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
