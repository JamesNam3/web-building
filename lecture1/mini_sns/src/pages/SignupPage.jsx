import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PET_TYPES, PHONE_RE, USERNAME_RE } from '../lib/constants'
import { CONFIG_ERROR, authErrorMessage, logAuthError } from '../lib/authErrors'
import { authRedirectUrl } from '../lib/authRedirect'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

const INITIAL = {
  username: '',
  email: '',
  password: '',
  display_name: '',
  phone: '',
  bio: '',
  pet_name: '',
  pet_type: '강아지',
  pet_age: '',
}

export default function SignupPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState(INITIAL)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [usernameState, setUsernameState] = useState('') // '', 'ok', 'taken', 'invalid'

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  async function checkUsername() {
    const u = form.username.trim().toLowerCase()
    if (!u) return setUsernameState('')
    if (!USERNAME_RE.test(u)) return setUsernameState('invalid')
    const { data } = await supabase.rpc('is_username_available', { p_username: u })
    setUsernameState(data ? 'ok' : 'taken')
    return data
  }

  async function submit(e) {
    e.preventDefault()
    setError('')
    const username = form.username.trim().toLowerCase()
    if (!USERNAME_RE.test(username)) {
      return setError('사용자명은 영문 소문자·숫자·_·. 으로 3~30자여야 해요.')
    }
    if (form.password.length < 6) return setError('비밀번호는 6자 이상이어야 해요.')
    if (!form.display_name.trim()) return setError('표시 이름을 입력해 주세요.')
    if (form.phone.trim() && !PHONE_RE.test(form.phone.trim())) {
      return setError('전화번호 형식을 확인해 주세요. (예: 010-1234-5678)')
    }

    if (!isSupabaseConfigured) return setError(authErrorMessage(CONFIG_ERROR, 'signup'))

    setBusy(true)
    const available = await checkUsername()
    if (!available) {
      setBusy(false)
      return setError(`@${username} 은(는) 이미 사용 중이에요.`)
    }

    const hasPet = form.pet_name.trim() !== ''
    const { data, error: err } = await supabase.auth.signUp({
      email: form.email.trim(),
      password: form.password, // Supabase Auth가 bcrypt로 암호화해 저장
      options: {
        emailRedirectTo: authRedirectUrl(),
        // DB 트리거(handle_new_auth_user)가 이 정보로 users 행을 만든다
        data: {
          username,
          display_name: form.display_name.trim(),
          phone: form.phone.trim(),
          bio: form.bio.trim(),
          pet_name: form.pet_name.trim(),
          pet_type: hasPet ? form.pet_type : '',
          pet_age: hasPet && form.pet_age !== '' ? String(Number(form.pet_age)) : '',
        },
      },
    })
    setBusy(false)
    if (err) {
      logAuthError('signup', err)
      return setError(authErrorMessage(err, 'signup'))
    }
    if (data.session) navigate('/', { replace: true })
    else setNotice('가입 완료! 메일함에서 인증 링크를 누른 뒤 로그인해 주세요. 🐾')
  }

  if (notice) {
    return (
      <div className="auth-page">
        <div className="card auth-card">
          <h1 className="auth-title">📮 메일을 확인해 주세요</h1>
          <p className="notice">{notice}</p>
          <Link to="/login" className="btn btn-primary btn-block">로그인하러 가기</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-page">
      <form className="card auth-card form" onSubmit={submit}>
        <h1 className="auth-title">🐾 회원가입</h1>
        <p className="muted center">우리 아이를 소개해 주세요!</p>

        <label className="field">
          <span>사용자명 (@아이디)</span>
          <div className="input-prefix">
            <b>@</b>
            <input
              value={form.username}
              onChange={(e) => {
                set('username')(e)
                setUsernameState('')
              }}
              onBlur={checkUsername}
              placeholder="choco_mom"
              maxLength={30}
              required
              autoComplete="username"
            />
          </div>
          {usernameState === 'ok' && <small className="ok">사용할 수 있는 아이디예요 ✓</small>}
          {usernameState === 'taken' && <small className="error">이미 사용 중인 아이디예요.</small>}
          {usernameState === 'invalid' && (
            <small className="error">영문 소문자·숫자·_·. 으로 3~30자</small>
          )}
        </label>
        <label className="field">
          <span>이메일</span>
          <input type="email" value={form.email} onChange={set('email')} maxLength={100} required autoComplete="email" />
        </label>
        <label className="field">
          <span>비밀번호 (6자 이상)</span>
          <input type="password" value={form.password} onChange={set('password')} required autoComplete="new-password" />
        </label>
        <label className="field">
          <span>표시 이름</span>
          <input value={form.display_name} onChange={set('display_name')} maxLength={50} placeholder="초코맘" required />
        </label>
        <label className="field">
          <span>전화번호 <em className="muted">(선택 · 다른 사람에게 보이지 않아요)</em></span>
          <input value={form.phone} onChange={set('phone')} maxLength={20} placeholder="010-1234-5678" autoComplete="tel" />
        </label>
        <label className="field">
          <span>소개글 <em className="muted">(선택)</em></span>
          <textarea rows={2} value={form.bio} onChange={set('bio')} placeholder="초코와 함께하는 매일 🐶" />
        </label>

        <fieldset className="pet-fieldset">
          <legend>반려동물 <em className="muted">(선택)</em></legend>
          <div className="pet-grid">
            <label className="field">
              <span>이름</span>
              <input value={form.pet_name} onChange={set('pet_name')} maxLength={50} placeholder="초코" />
            </label>
            <label className="field">
              <span>종류</span>
              <select value={form.pet_type} onChange={set('pet_type')}>
                {PET_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
            <label className="field">
              <span>나이</span>
              <input type="number" min={0} max={50} value={form.pet_age} onChange={set('pet_age')} placeholder="3" />
            </label>
          </div>
        </fieldset>

        {error && <p className="error">{error}</p>}
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? '가입 중...' : '가입하기'}</button>
        <p className="muted small center">
          이미 회원이신가요? <Link to="/login" className="text-link">로그인</Link>
        </p>
      </form>
    </div>
  )
}
