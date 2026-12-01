import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ImageCredit from '../components/ImageCredit'
import ImagePicker from '../components/ImagePicker'
import { useAuth } from '../context/AuthContext'
import { CATEGORIES, CATEGORY_EMOJI } from '../lib/constants'
import { trackDownload } from '../lib/images'
import { supabase } from '../lib/supabase'

const STEPS = ['내용 작성', '이미지 보기', '이미지 선택', '게시']

export default function NewPostPage() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  // screen: 1 = 카테고리+내용, 2 = 이미지 보기/선택, 3 = 확인 후 저장
  const [screen, setScreen] = useState(1)
  const [category, setCategory] = useState('자랑')
  const [title, setTitle] = useState('')
  const [caption, setCaption] = useState('')
  const [image, setImage] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const activeStep = screen === 1 ? 0 : screen === 2 ? (image ? 2 : 1) : 3

  function next1(e) {
    e.preventDefault()
    if (!caption.trim()) return setError('내용을 입력해 주세요.')
    setError('')
    setScreen(2)
  }

  async function publish() {
    if (!image) return
    setBusy(true)
    setError('')
    trackDownload(image)
    // 4단계: 선택한 이미지 링크 → image_url, 작가 이름 → image_author
    const { data, error: err } = await supabase
      .from('posts')
      .insert({
        user_id: profile.id,
        title: title.trim() || null,
        caption: caption.trim(),
        category,
        image_url: image.url,
        image_author: image.author ? image.author.slice(0, 100) : null,
      })
      .select('id')
      .single()
    setBusy(false)
    if (err) return setError(err.message)
    navigate(`/posts/${data.id}`, { replace: true })
  }

  return (
    <div className="new-post">
      <h1 className="page-title">새 게시물</h1>
      <ol className="stepper">
        {STEPS.map((s, i) => (
          <li key={s} className={i < activeStep ? 'done' : i === activeStep ? 'current' : ''}>
            <span className="step-num">{i < activeStep ? '✓' : i + 1}</span>
            <span className="step-label">{s}</span>
          </li>
        ))}
      </ol>

      {/* 1단계: 카테고리 선택 + 내용 입력 */}
      <form className="card form step-card" onSubmit={next1} hidden={screen !== 1}>
        <div className="field">
          <span>카테고리</span>
          <div className="chips">
            {CATEGORIES.map((c) => (
              <button
                type="button"
                key={c}
                className={`chip${category === c ? ' active' : ''}`}
                onClick={() => setCategory(c)}
              >
                {CATEGORY_EMOJI[c]} {c}
              </button>
            ))}
          </div>
        </div>
        <label className="field">
          <span>제목 <em className="muted">(선택 · 목록에 보여요)</em></span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} placeholder="예: 초코의 첫 산책!" />
        </label>
        <label className="field">
          <span>내용</span>
          <textarea
            rows={6}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="우리 아이 이야기를 들려주세요 🐾"
            required
          />
        </label>
        {error && screen === 1 && <p className="error">{error}</p>}
        <div className="row-end">
          <button className="btn btn-primary">다음: 이미지 고르기 →</button>
        </div>
      </form>

      {/* 2·3단계: 랜덤 이미지 보기 + 선택 (숨겨도 상태 유지) */}
      <section className="card step-card" hidden={screen !== 2}>
        <h2 className="step-title">{image ? '마음에 드는 이미지를 골랐어요!' : '마음에 드는 이미지를 골라 주세요'}</h2>
        <ImagePicker selected={image} onSelect={setImage} />
        <div className="row-between">
          <button className="btn btn-ghost" onClick={() => setScreen(1)}>← 이전</button>
          <button className="btn btn-primary" disabled={!image} onClick={() => setScreen(3)}>
            다음: 확인 →
          </button>
        </div>
      </section>

      {/* 4단계: 확인 후 게시 */}
      {screen === 3 && image && (
        <section className="card step-card">
          <h2 className="step-title">이렇게 올라가요</h2>
          <div className="preview">
            <img src={image.url} alt="" className="preview-image" />
            <div className="preview-body">
              <span className="tag">{CATEGORY_EMOJI[category]} {category}</span>
              {title.trim() && <p className="post-title">{title.trim()}</p>}
              <p className="caption pre-wrap">
                <span className="caption-user">{profile?.username}</span>
                {caption.trim()}
              </p>
              <ImageCredit url={image.url} author={image.author} />
            </div>
          </div>
          {error && <p className="error">{error}</p>}
          <div className="row-between">
            <button className="btn btn-ghost" onClick={() => setScreen(2)} disabled={busy}>← 이미지 다시 고르기</button>
            <button className="btn btn-primary" onClick={publish} disabled={busy}>
              {busy ? '올리는 중...' : '🐾 게시하기'}
            </button>
          </div>
        </section>
      )}
    </div>
  )
}
