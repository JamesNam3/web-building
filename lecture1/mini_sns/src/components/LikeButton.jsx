import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getLikedSet, toggleLike } from '../lib/likes'

export default function LikeButton({ postId, count, onChange, large = false }) {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [liked, setLiked] = useState(false)
  const [n, setN] = useState(count)
  const [busy, setBusy] = useState(false)
  const [pop, setPop] = useState(false)

  useEffect(() => setN(count), [count])
  useEffect(() => {
    setLiked(profile ? getLikedSet(profile.id).has(postId) : false)
  }, [profile, postId])

  async function click() {
    if (!profile) return navigate('/login')
    if (busy) return
    setBusy(true)
    const prev = { liked, n }
    // 먼저 화면에 반영하고, 실패하면 되돌린다
    setLiked(!liked)
    setN(Math.max(0, n + (liked ? -1 : 1)))
    if (!liked) setPop(true)
    try {
      const r = await toggleLike(profile.id, postId)
      setLiked(r.liked)
      setN(r.count)
      onChange?.(r.count)
    } catch (e) {
      setLiked(prev.liked)
      setN(prev.n)
      alert(`좋아요를 처리하지 못했어요: ${e.message}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      className={`like-btn${liked ? ' on' : ''}${large ? ' large' : ''}${pop ? ' pop' : ''}`}
      onClick={click}
      onAnimationEnd={() => setPop(false)}
      aria-pressed={liked}
      aria-label={liked ? '좋아요 취소' : '좋아요'}
    >
      <span className="like-icon">{liked ? '❤️' : '🤍'}</span>
      <span>{n}</span>
    </button>
  )
}
