export const CATEGORIES = ['자랑', '질문', '산책', '간식후기', '입양']

export const CATEGORY_EMOJI = {
  자랑: '✨',
  질문: '❓',
  산책: '🦮',
  간식후기: '🍖',
  입양: '🏡',
}

export const PET_TYPES = ['강아지', '고양이', '햄스터', '토끼', '새', '기타']

export const USERNAME_RE = /^[a-z0-9_.]{3,30}$/
export const PHONE_RE = /^0\d{1,2}-?\d{3,4}-?\d{4}$/

export const PAGE_SIZE = 12

export function petEmoji(type) {
  switch (type) {
    case '강아지': return '🐶'
    case '고양이': return '🐱'
    case '햄스터': return '🐹'
    case '토끼': return '🐰'
    case '새': return '🐦'
    default: return '🐾'
  }
}

export function timeAgo(iso) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000
  if (diff < 60) return '방금 전'
  if (diff < 3600) return `${Math.floor(diff / 60)}분 전`
  if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)}일 전`
  return formatDate(iso)
}

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })
}

// 게시물 수정 여부 (좋아요 변경은 updated_at 을 바꾸지 않음)
export function isEdited(post) {
  return new Date(post.updated_at).getTime() - new Date(post.created_at).getTime() > 1000
}
