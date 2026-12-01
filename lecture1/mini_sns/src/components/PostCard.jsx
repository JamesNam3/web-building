import { Link } from 'react-router-dom'
import { CATEGORY_EMOJI, timeAgo } from '../lib/constants'
import Avatar from './Avatar'
import ImageCredit from './ImageCredit'
import LikeButton from './LikeButton'

// posts_feed 뷰의 행 하나를 피드 카드로 표시
export default function PostCard({ post }) {
  return (
    <article className="card post-card">
      <div className="post-head">
        <Link to={`/u/${post.username}`} className="author">
          <Avatar user={post} size={38} />
          <span className="author-text">
            <strong>{post.display_name}</strong>
            <span className="muted small">@{post.username} · {timeAgo(post.created_at)}</span>
          </span>
        </Link>
        <span className="tag">{CATEGORY_EMOJI[post.category]} {post.category}</span>
      </div>

      <Link to={`/posts/${post.id}`} className="post-image-link">
        <img className="post-image" src={post.image_url} alt={post.title || post.caption.slice(0, 40)} loading="lazy" />
      </Link>

      <div className="post-body">
        <div className="post-actions">
          <LikeButton postId={post.id} count={post.likes_count} />
          <Link to={`/posts/${post.id}`} className="comment-link">💬 {post.comments_count}</Link>
        </div>
        {post.title && (
          <Link to={`/posts/${post.id}`} className="post-title">{post.title}</Link>
        )}
        <p className="caption clamp-3">
          <Link to={`/u/${post.username}`} className="caption-user">{post.username}</Link>
          {post.caption}
        </p>
        <ImageCredit url={post.image_url} author={post.image_author} />
      </div>
    </article>
  )
}
