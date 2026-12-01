import { useCallback, useEffect, useRef, useState } from 'react'
import { SEARCH_PRESETS, fetchRandomImages, hasUnsplash } from '../lib/images'

// 2단계: 랜덤 이미지 여러 개 보여주기 / 3단계: 하나 선택 (새로고침으로 다른 이미지)
export default function ImagePicker({ selected, onSelect }) {
  const [query, setQuery] = useState('dog')
  const [custom, setCustom] = useState('')
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const reqRef = useRef(0)

  const load = useCallback(async (q) => {
    const req = ++reqRef.current
    setLoading(true)
    setError('')
    try {
      const imgs = await fetchRandomImages(q, 9)
      if (req === reqRef.current) setImages(imgs)
    } catch (e) {
      if (req === reqRef.current) setError(e.message)
    } finally {
      if (req === reqRef.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    load(query)
  }, [query, load])

  function searchCustom(e) {
    e.preventDefault()
    const q = custom.trim()
    if (!q) return
    if (q === query) load(q)
    else setQuery(q)
  }

  return (
    <div className="picker">
      <div className="picker-toolbar">
        <div className="chips">
          {SEARCH_PRESETS.map((p) => (
            <button
              key={p.query}
              type="button"
              className={`chip${query === p.query ? ' active' : ''}`}
              onClick={() => setQuery(p.query)}
            >
              {p.label}
            </button>
          ))}
        </div>
        <form className="picker-search" onSubmit={searchCustom}>
          <input
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="검색어 (예: corgi)"
            aria-label="이미지 검색어"
          />
          <button className="btn btn-ghost btn-sm" type="submit">검색</button>
        </form>
        <button type="button" className="btn btn-soft btn-sm" onClick={() => load(query)} disabled={loading}>
          🔄 새로고침
        </button>
      </div>

      {!hasUnsplash && (
        <p className="notice small">
          Unsplash API 키가 설정되지 않아 무료 강아지/고양이 이미지(dog.ceo · thecatapi)를 보여 드려요.
        </p>
      )}
      {error && <p className="error">{error}</p>}

      <div className={`image-grid${loading ? ' is-loading' : ''}`}>
        {images.map((img) => {
          const isSelected = selected?.url === img.url
          return (
            <button
              key={img.id}
              type="button"
              className={`image-option${isSelected ? ' selected' : ''}`}
              onClick={() => onSelect(isSelected ? null : img)}
              aria-pressed={isSelected}
              title={`📷 ${img.author}`}
            >
              <img src={img.thumb} alt={img.alt} loading="lazy" />
              <span className="image-author">📷 {img.author}</span>
              {isSelected && <span className="check">✓</span>}
            </button>
          )
        })}
        {loading && images.length === 0 &&
          Array.from({ length: 9 }, (_, i) => <div key={i} className="image-option skeleton" />)}
      </div>
    </div>
  )
}
