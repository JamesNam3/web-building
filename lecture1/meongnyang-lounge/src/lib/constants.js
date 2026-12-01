export const CATEGORIES = ['자랑', '질문', '산책', '간식후기', '입양']

export const PET_TYPES = ['강아지', '고양이', '햄스터', '토끼', '새', '기타']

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
  return new Date(iso).toLocaleDateString('ko-KR')
}
