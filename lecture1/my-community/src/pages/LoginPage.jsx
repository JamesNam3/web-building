import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PetIllustration from '../components/PetIllustration'
import { supabase } from '../lib/supabase'

export default function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (err) {
      setError(
        err.message.includes('Email not confirmed')
          ? '이메일 인증이 아직 안 됐어요. 메일함을 확인해 주세요.'
          : '아이디 또는 비밀번호가 올바르지 않아요.',
      )
      return
    }
    navigate('/')
  }

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <PetIllustration />
        <h1 className="auth-title">🐾 멍냥라운지</h1>
        <p className="auth-welcome">오늘도 우리 아이 자랑하러 오셨나요?</p>

        <form onSubmit={submit} className="form">
          <label>
            아이디 (이메일)
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" placeholder="you@example.com" />
          </label>
          <label>
            비밀번호
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" placeholder="••••••" />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="btn btn-primary btn-block" disabled={busy}>
            {busy ? '로그인 중...' : '로그인'}
          </button>
        </form>

        <p className="auth-switch">
          아직 회원이 아니신가요? <Link to="/signup">회원가입</Link>
        </p>
      </div>
    </div>
  )
}
