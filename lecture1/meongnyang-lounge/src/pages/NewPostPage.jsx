import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { CATEGORIES } from '../lib/constants'
import { IMAGE_BUCKET, supabase } from '../lib/supabase'

const MAX_SIZE = 5 * 1024 * 1024

export default function NewPostPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState(CATEGORIES[0])
  const [content, setContent] = useState('')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!file) return setPreview('')
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  function pickFile(e) {
    const f = e.target.files?.[0]
    if (!f) return
    if (!f.type.startsWith('image/')) return setError('이미지 파일만 올릴 수 있어요.')
    if (f.size > MAX_SIZE) return setError('사진은 5MB 이하만 올릴 수 있어요.')
    setError('')
    setFile(f)
  }

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')

    let image_url = null
    if (file) {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
      const path = `${user.id}/${crypto.randomUUID()}.${ext}`
      const { error: upErr } = await supabase.storage.from(IMAGE_BUCKET).upload(path, file, { contentType: file.type })
      if (upErr) {
        setBusy(false)
        return setError(`사진 업로드 실패: ${upErr.message}`)
      }
      image_url = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path).data.publicUrl
    }

    const { data, error: err } = await supabase
      .from('posts')
      .insert({ title: title.trim(), category, content: content.trim(), image_url })
      .select('id')
      .single()
    setBusy(false)
    if (err) return setError(err.message)
    navigate(`/posts/${data.id}`)
  }

  return (
    <form className="card editor" onSubmit={submit}>
      <h1 className="page-title">✏️ 새 글 쓰기</h1>

      <label className="upload-box">
        {preview ? (
          <img src={preview} alt="미리보기" />
        ) : (
          <span>📷 우리 아이 사진을 올려주세요<br /><small className="muted">JPG · PNG · WEBP · GIF, 5MB 이하</small></span>
        )}
        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={pickFile} hidden />
      </label>
      {file && <button type="button" className="link-btn" onClick={() => setFile(null)}>사진 빼기</button>}

      <div className="form">
        <div>
          <span className="label-text">카테고리</span>
          <div className="filters compact">
            {CATEGORIES.map((c) => (
              <button type="button" key={c} className={`chip ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>
                #{c}
              </button>
            ))}
          </div>
        </div>
        <label>
          제목
          <input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={200} placeholder="예: 우리 초코 첫 산책했어요!" />
        </label>
        <label>
          내용
          <textarea value={content} onChange={(e) => setContent(e.target.value)} required maxLength={5000} rows={8} placeholder="자유롭게 이야기를 들려주세요 🐾" />
        </label>
        {error && <p className="error">{error}</p>}
        <div className="row-end">
          <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>취소</button>
          <button className="btn btn-primary" disabled={busy || !title.trim() || !content.trim()}>
            {busy ? '올리는 중...' : '등록하기'}
          </button>
        </div>
      </div>
    </form>
  )
}
