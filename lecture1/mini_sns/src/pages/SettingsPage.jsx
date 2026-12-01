import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Avatar from '../components/Avatar'
import { useAuth } from '../context/AuthContext'
import { PET_TYPES, PHONE_RE } from '../lib/constants'
import { fetchRandomImages } from '../lib/images'
import { clearLikes } from '../lib/likes'
import { supabase } from '../lib/supabase'

export default function SettingsPage() {
  const { profile, refreshProfile, signOut } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(() => ({
    display_name: profile.display_name ?? '',
    bio: profile.bio ?? '',
    profile_image_url: profile.profile_image_url ?? '',
    phone: '',
    pet_name: profile.pet_name ?? '',
    pet_type: profile.pet_type || '강아지',
    pet_age: profile.pet_age ?? '',
  }))
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  // 이메일·전화번호는 본인만 조회 가능한 RPC 로 가져온다
  useEffect(() => {
    supabase.rpc('get_my_contact').then(({ data }) => {
      const row = data?.[0]
      if (!row) return
      setEmail(row.email ?? '')
      setForm((f) => ({ ...f, phone: row.phone ?? '' }))
    })
  }, [])

  const set = (key) => (e) => {
    setSaved(false)
    setForm({ ...form, [key]: e.target.value })
  }

  async function randomAvatar() {
    try {
      const [img] = await fetchRandomImages(form.pet_type === '고양이' ? 'cat' : 'dog', 1)
      if (img) setForm({ ...form, profile_image_url: img.thumb })
      setSaved(false)
    } catch (e) {
      setError(e.message)
    }
  }

  async function save(e) {
    e.preventDefault()
    setError('')
    if (!form.display_name.trim()) return setError('표시 이름을 입력해 주세요.')
    if (form.phone.trim() && !PHONE_RE.test(form.phone.trim())) {
      return setError('전화번호 형식을 확인해 주세요. (예: 010-1234-5678)')
    }
    const url = form.profile_image_url.trim()
    if (url && !/^https:\/\/\S+$/.test(url)) return setError('프로필 사진은 https:// 로 시작하는 주소여야 해요.')
    if (url.length > 500) return setError('프로필 사진 주소가 너무 길어요. (500자 이하)')

    const hasPet = form.pet_name.trim() !== ''
    setBusy(true)
    const { error: err } = await supabase
      .from('users')
      .update({
        display_name: form.display_name.trim(),
        bio: form.bio.trim() || null,
        profile_image_url: url || null,
        phone: form.phone.trim() || null,
        pet_name: hasPet ? form.pet_name.trim() : null,
        pet_type: hasPet ? form.pet_type : null,
        pet_age: hasPet && form.pet_age !== '' ? Number(form.pet_age) : null,
      })
      .eq('id', profile.id)
    setBusy(false)
    if (err) return setError(err.message)
    await refreshProfile()
    setSaved(true)
  }

  async function deleteAccount() {
    const answer = prompt(
      `정말 탈퇴할까요? 작성한 게시물과 댓글이 모두 삭제되며 되돌릴 수 없어요.\n계속하려면 아이디 "${profile.username}" 를 입력하세요.`,
    )
    if (answer === null) return
    if (answer.trim() !== profile.username) return alert('아이디가 일치하지 않아 취소했어요.')
    const { error: err } = await supabase.rpc('delete_my_account')
    if (err) return alert(`탈퇴하지 못했어요: ${err.message}`)
    clearLikes(profile.id)
    await signOut()
    alert('탈퇴가 완료됐어요. 그동안 고마웠어요 🐾')
    navigate('/', { replace: true })
  }

  return (
    <div className="settings">
      <h1 className="page-title">프로필 편집</h1>
      <form className="card form" onSubmit={save}>
        <div className="avatar-row">
          <Avatar user={{ ...profile, profile_image_url: form.profile_image_url, pet_type: form.pet_type }} size={80} />
          <div className="avatar-actions">
            <p><b>@{profile.username}</b> <span className="muted small">{email}</span></p>
            <button type="button" className="btn btn-soft btn-sm" onClick={randomAvatar}>🎲 랜덤 반려동물 사진</button>
          </div>
        </div>
        <label className="field">
          <span>프로필 사진 주소 <em className="muted">(선택)</em></span>
          <input value={form.profile_image_url} onChange={set('profile_image_url')} placeholder="https://..." />
        </label>
        <label className="field">
          <span>표시 이름</span>
          <input value={form.display_name} onChange={set('display_name')} maxLength={50} required />
        </label>
        <label className="field">
          <span>소개글</span>
          <textarea rows={3} value={form.bio} onChange={set('bio')} />
        </label>
        <label className="field">
          <span>전화번호 <em className="muted">(나만 볼 수 있어요)</em></span>
          <input value={form.phone} onChange={set('phone')} maxLength={20} placeholder="010-1234-5678" />
        </label>
        <fieldset className="pet-fieldset">
          <legend>반려동물</legend>
          <div className="pet-grid">
            <label className="field">
              <span>이름</span>
              <input value={form.pet_name} onChange={set('pet_name')} maxLength={50} />
            </label>
            <label className="field">
              <span>종류</span>
              <select value={form.pet_type} onChange={set('pet_type')}>
                {PET_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
            <label className="field">
              <span>나이</span>
              <input type="number" min={0} max={50} value={form.pet_age} onChange={set('pet_age')} />
            </label>
          </div>
        </fieldset>
        {error && <p className="error">{error}</p>}
        {saved && <p className="ok">저장했어요 ✓</p>}
        <div className="row-between">
          <button type="button" className="btn btn-ghost" onClick={() => navigate(`/u/${profile.username}`)}>
            내 프로필 보기
          </button>
          <button className="btn btn-primary" disabled={busy}>{busy ? '저장 중...' : '저장'}</button>
        </div>
      </form>

      <section className="card danger-zone">
        <h2>회원 탈퇴</h2>
        <p className="muted small">탈퇴하면 내 게시물과 댓글이 모두 삭제돼요.</p>
        <button className="btn btn-danger btn-sm" onClick={deleteAccount}>회원 탈퇴</button>
      </section>
    </div>
  )
}
