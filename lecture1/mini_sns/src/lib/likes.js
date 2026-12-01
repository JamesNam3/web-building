import { supabase } from './supabase'

// 좋아요는 posts.likes_count 숫자로만 관리한다 (별도 테이블 없음).
// 누가 눌렀는지는 DB에 없으므로, 내가 누른 게시물 목록은 이 브라우저에 기억한다.

const keyFor = (userId) => `mini_sns:liked:${userId}`

export function getLikedSet(userId) {
  try {
    return new Set(JSON.parse(localStorage.getItem(keyFor(userId)) || '[]'))
  } catch {
    return new Set()
  }
}

function saveLikedSet(userId, set) {
  try {
    localStorage.setItem(keyFor(userId), JSON.stringify([...set]))
  } catch {
    /* 저장소를 쓸 수 없는 환경 */
  }
}

export function clearLikes(userId) {
  try {
    localStorage.removeItem(keyFor(userId))
  } catch {
    /* noop */
  }
}

/** 좋아요 토글 → { liked, count } */
export async function toggleLike(userId, postId) {
  const liked = getLikedSet(userId)
  const wasLiked = liked.has(postId)
  const { data, error } = await supabase.rpc('change_likes', {
    p_post_id: postId,
    p_delta: wasLiked ? -1 : 1,
  })
  if (error) throw error
  if (wasLiked) liked.delete(postId)
  else liked.add(postId)
  saveLikedSet(userId, liked)
  return { liked: !wasLiked, count: data }
}
