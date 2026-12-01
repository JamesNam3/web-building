import { Link } from 'react-router-dom'

const MEDALS = ['🥇', '🥈', '🥉']

// 이번 주(최근 7일) 받은 발바닥 수 기준 TOP 3
export default function TopPosts({ posts }) {
  if (posts.length === 0) return null
  return (
    <section className="top-posts">
      <h2 className="section-title">🏆 이번 주 인기 게시물 TOP 3</h2>
      <ol className="top-list">
        {posts.map((p, i) => (
          <li key={p.id}>
            <Link to={`/posts/${p.id}`} className="card top-item">
              <span className="medal">{MEDALS[i]}</span>
              {p.image_url ? (
                <img src={p.image_url} alt="" className="top-thumb" />
              ) : (
                <div className="top-thumb img-placeholder small">🐾</div>
              )}
              <div className="top-info">
                <strong className="ellipsis">{p.title}</strong>
                <span className="muted small">
                  {p.author_name} · 이번 주 🐾 {p.week_like_count}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}
