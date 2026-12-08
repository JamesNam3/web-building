import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthNotice from '../components/AuthNotice'
import PasswordInput from '../components/PasswordInput'
import PetIllustration from '../components/PetIllustration'
import { AuthErrorType, CONFIG_ERROR, authErrorMessage, classifyAuthError, logAuthError } from '../lib/authErrors'
import { authRedirectUrl } from '../lib/authRedirect'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

export default function LoginPage() {
  const navigate = useNavigate()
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
    navigate('/', { replace: true })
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
      <div className="card auth-card">
        <PetIllustration />
        <h1 className="auth-title">🐾 멍냥라운지</h1>
        <p className="auth-welcome">오늘도 우리 아이 자랑하러 오셨나요?</p>

        <form onSubmit={submit} className="form" aria-busy={busy}>
          <AuthNotice />
          <fieldset className="auth-fields" disabled={busy}>
            <label>
              아이디 (이메일)
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" placeholder="you@example.com" />
            </label>
            <label>
              비밀번호
              <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••" />
            </label>
          </fieldset>
          {error && <p className="error" role="alert">{error}</p>}
          {errorType === AuthErrorType.EMAIL_NOT_CONFIRMED && (
            <button type="button" className="auth-link-btn small" onClick={resendConfirmation} disabled={busy}>
              인증 메일 다시 보내기
            </button>
          )}
          {info && <p className="notice auth-notice-ok">{info}</p>}
          <button className="btn btn-primary btn-block" disabled={busy}>
            {busy ? '⏳ 로그인 중...' : '로그인'}
          </button>
          <div className="auth-links">
            <Link to="/forgot-password">비밀번호를 잊으셨나요?</Link>
          </div>
        </form>

        <p className="auth-switch">
          아직 회원이 아니신가요? <Link to="/signup">회원가입</Link>
        </p>
        <p className="auth-switch small">
          멍냥라운지 <b>SNS</b>(mini_sns)에 가입하셨나요?{' '}
          <a href={`${import.meta.env.BASE_URL}mini_sns/#/login`}>SNS 로그인으로 이동</a>
          <br />
          <span className="muted">커뮤니티와 SNS는 계정이 따로 관리돼요.</span>
        </p>
      </div>
    </div>
  )
}
