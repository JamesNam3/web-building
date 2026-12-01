import { Link } from 'react-router-dom'
import { timeAgo } from '../lib/constants'
import PetBadge from './PetBadge'

export default function PostCard({ post }) {
  return (
    <Link to={`/posts/${post.id}`} className="card post-card">
      <div className="post-card-img">
        {post.image_url ? (
          <img src={post.image_url} alt={post.title} loading="lazy" />
        ) : (
          <div className="img-placeholder">🐾</div>
        )}
        <span className="tag tag-float">#{post.category}</span>
      </div>
      <div className="post-card-body">
        <h3 className="post-card-title">{post.title}</h3>
        <div className="post-card-author">
          <span>{post.author_name}</span>
          <PetBadge pet={post} />
        </div>
        <div className="post-card-meta">
          <span>🐾 {post.like_count}</span>
          <span>💬 {post.comment_count}</span>
          <span className="muted">{timeAgo(post.created_at)}</span>
        </div>
      </div>
    </Link>
  )
}
