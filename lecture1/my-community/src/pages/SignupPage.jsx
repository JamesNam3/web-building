import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PET_TYPES } from '../lib/constants'
import { CONFIG_ERROR, authErrorMessage, logAuthError } from '../lib/authErrors'
import { authRedirectUrl } from '../lib/authRedirect'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

const INITIAL = { email: '', password: '', name: '', phone: '', pet_name: '', pet_type: '강아지', pet_age: '' }
const PHONE_RE = /^0\d{1,2}-?\d{3,4}-?\d{4}$/

export default function SignupPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState(INITIAL)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (form.password.length < 6) return setError('비밀번호는 6자 이상이어야 해요.')
    if (!form.name.trim()) return setError('이름을 입력해 주세요.')
    if (form.phone.trim() && !PHONE_RE.test(form.phone.trim())) {
      return setError('전화번호 형식을 확인해 주세요. (예: 010-1234-5678)')
    }

    if (!isSupabaseConfigured) return setError(authErrorMessage(CONFIG_ERROR, 'signup'))

    setBusy(true)
    const { data, error: err } = await supabase.auth.signUp({
      email: form.email.trim(),
      password: form.password,
      options: {
        // 인증 메일 링크가 배포된 사이트로 돌아오도록
        emailRedirectTo: authRedirectUrl(),
        // DB 트리거가 이 정보로 users 행을 만든다 (비밀번호는 Supabase Auth가 암호화해 보관)
        data: {
          name: form.name.trim(),
          phone: form.phone.trim(),
          pet_name: form.pet_name.trim(),
          pet_type: form.pet_name.trim() ? form.pet_type : '',
          pet_age: form.pet_age === '' ? '' : String(Number(form.pet_age)),
        },
      },
    })
    setBusy(false)
    if (err) {
      logAuthError('signup', err)
      return setError(authErrorMessage(err, 'signup'))
    }

    if (data.session) navigate('/')
    else setNotice('가입 완료! 메일함에서 인증 링크를 누른 뒤 로그인해 주세요. 🐾')
  }

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <h1 className="auth-title">🐾 회원가입</h1>
        <p className="auth-welcome">우리 아이를 소개해 주세요!</p>

        {notice ? (
          <>
            <p className="notice">{notice}</p>
            <Link to="/login" className="btn btn-primary btn-block">로그인하러 가기</Link>
          </>
        ) : (
          <form onSubmit={submit} className="form">
            <label>
              아이디 (이메일)
              <input type="email" value={form.email} onChange={set('email')} required autoComplete="email" />
            </label>
            <label>
              비밀번호 (6자 이상)
              <input type="password" value={form.password} onChange={set('password')} required autoComplete="new-password" />
            </label>
            <label>
              이름
              <input value={form.name} onChange={set('name')} required maxLength={50} placeholder="예: 초코아빠" autoComplete="nickname" />
            </label>
            <label>
              전화번호 (선택)
              <input type="tel" value={form.phone} onChange={set('phone')} maxLength={20} placeholder="010-1234-5678" autoComplete="tel" />
            </label>

            <fieldset className="pet-fieldset">
              <legend>🐶 반려동물 프로필 (선택)</legend>
              <label>
                이름
                <input value={form.pet_name} onChange={set('pet_name')} maxLength={50} placeholder="예: 초코" />
              </label>
              <div className="row">
                <label>
                  종류
                  <select value={form.pet_type} onChange={set('pet_type')}>
                    {PET_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </label>
                <label>
                  나이
                  <input type="number" min={0} max={40} value={form.pet_age} onChange={set('pet_age')} placeholder="살" />
                </label>
              </div>
            </fieldset>

            {error && <p className="error">{error}</p>}
            <button className="btn btn-primary btn-block" disabled={busy}>
              {busy ? '가입 중...' : '가입하기'}
            </button>
          </form>
        )}

        <p className="auth-switch">
          이미 회원이신가요? <Link to="/login">로그인</Link>
        </p>
      </div>
    </div>
  )
}
