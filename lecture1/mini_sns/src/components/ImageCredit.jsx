import { isUnsplashUrl } from '../lib/images'

export default function ImageCredit({ url, author }) {
  if (!author) return null
  if (isUnsplashUrl(url)) {
    return (
      <p className="credit">
        📷 Photo by {author} on{' '}
        <a href="https://unsplash.com/?utm_source=mini_sns&utm_medium=referral" target="_blank" rel="noreferrer">
          Unsplash
        </a>
      </p>
    )
  }
  return <p className="credit">📷 {author}</p>
}
