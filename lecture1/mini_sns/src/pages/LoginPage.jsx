import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthNotice from '../components/AuthNotice'
import PasswordInput from '../components/PasswordInput'
import { AuthErrorType, CONFIG_ERROR, authErrorMessage, classifyAuthError, logAuthError } from '../lib/authErrors'
import { authRedirectUrl } from '../lib/authRedirect'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [errorType, setErrorType] = useState(null)
  const [info, setInfo] = useState('')
  const busyRef = useRef(false) // 빠른 연속 클릭(렌더 전)까지 막기 위한 잠금

  async function submit(e) {
    e.preventDefault()
    if (busyRef.current) return
    setError('')
    setInfo('')
    setErrorType(null)
    if (!isSupabaseConfigured) {
      setErrorType(AuthErrorType.CONFIG)
      return setError(authErrorMessage(CONFIG_ERROR, 'login'))
    }

    busyRef.current = true
    setBusy(true)
    let err = null
    try {
      ;({ error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password }))
    } catch (thrown) {
      err = thrown
    } finally {
      busyRef.current = false
      setBusy(false)
    }
    if (err) {
      logAuthError('login', err)
      setErrorType(classifyAuthError(err))
      return setError(authErrorMessage(err, 'login'))
    }
    setPassword('')
    navigate(location.state?.from ?? '/', { replace: true })
  }

  async function resendConfirmation() {
    if (busyRef.current) return
    busyRef.current = true
    setBusy(true)
    const { error: err } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim(),
      options: { emailRedirectTo: authRedirectUrl() },
    })
    busyRef.current = false
    setBusy(false)
    if (err) {
      logAuthError('resend', err)
      return setError(authErrorMessage(err, 'resend'))
    }
    setError('')
    setErrorType(null)
    setInfo('인증 메일을 다시 보냈어요. 메일함(스팸함 포함)을 확인해 주세요.')
  }

  return (
    <div className="auth-page">
      <form className="card auth-card form" onSubmit={submit} aria-busy={busy}>
        <h1 className="auth-title">🐾 로그인</h1>
        <p className="muted center">다시 만나서 반가워요!</p>
        <AuthNotice />
        <fieldset className="auth-fields" disabled={busy}>
          <label className="field">
            <span>이메일</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </label>
          <label className="field">
            <span>비밀번호</span>
            <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
        </fieldset>
        {error && <p className="error" role="alert">{error}</p>}
        {errorType === AuthErrorType.EMAIL_NOT_CONFIRMED && (
          <button type="button" className="auth-link-btn small" onClick={resendConfirmation} disabled={busy}>
            인증 메일 다시 보내기
          </button>
        )}
        {info && <p className="ok">{info}</p>}
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? '⏳ 로그인 중...' : '로그인'}</button>
        <div className="auth-links">
          <Link to="/forgot-password" className="text-link">비밀번호를 잊으셨나요?</Link>
          <span className="muted">
            처음이신가요? <Link to="/signup" className="text-link">회원가입</Link>
          </span>
        </div>
      </form>
    </div>
  )
}
