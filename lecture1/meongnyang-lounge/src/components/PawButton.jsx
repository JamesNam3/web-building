// ❤️ 대신 쓰는 발바닥 좋아요 버튼
export default function PawButton({ liked, count, onClick, size = 'md', disabled }) {
  return (
    <button
      type="button"
      className={`paw-btn paw-${size} ${liked ? 'liked' : ''}`}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={liked}
      aria-label={liked ? '발바닥 취소' : '발바닥 꾹'}
    >
      <span className="paw-icon">🐾</span>
      <span>{count}</span>
    </button>
  )
}
