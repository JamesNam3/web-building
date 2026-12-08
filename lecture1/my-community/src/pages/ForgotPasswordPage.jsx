import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CONFIG_ERROR, authErrorMessage, logAuthError } from '../lib/authErrors'
import { authRedirectUrl } from '../lib/authRedirect'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

const COOLDOWN_SECONDS = 60

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const busyRef = useRef(false)

  useEffect(() => {
    if (cooldown <= 0) return
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  async function submit(e) {
    e.preventDefault()
    if (busyRef.current || cooldown > 0) return
    setError('')
    if (!isSupabaseConfigured) return setError(authErrorMessage(CONFIG_ERROR, 'reset_request'))

    busyRef.current = true
    setBusy(true)
    let err = null
    try {
      // 링크는 앱 루트(?code=…)로 돌아오고, 앱이 #/reset-password 로 보내 준다 (HashRouter 와 충돌 방지)
      ;({ error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: authRedirectUrl() }))
    } catch (thrown) {
      err = thrown
    } finally {
      busyRef.current = false
      setBusy(false)
    }
    if (err) {
      logAuthError('reset_request', err)
      return setError(authErrorMessage(err, 'reset_request'))
    }
    // 가입 여부와 관계없이 같은 안내를 보여 계정 존재 여부가 드러나지 않게 한다
    setSent(true)
    setCooldown(COOLDOWN_SECONDS)
  }

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <h1 className="auth-title">🔑 비밀번호 찾기</h1>
        <p className="auth-welcome">가입한 이메일로 비밀번호 재설정 링크를 보내 드려요.</p>
        <form onSubmit={submit} className="form" aria-busy={busy}>
          <fieldset className="auth-fields" disabled={busy}>
            <label>
              아이디 (이메일)
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" placeholder="you@example.com" />
            </label>
          </fieldset>
          {error && <p className="error" role="alert">{error}</p>}
          {sent && (
            <p className="notice auth-notice-ok" role="status">
              입력하신 이메일이 가입된 계정이라면 비밀번호 재설정 메일이 발송돼요. 메일함(스팸함 포함)을 확인하고,
              <b> 이 브라우저에서</b> 링크를 열어 주세요.
            </p>
          )}
          <button className="btn btn-primary btn-block" disabled={busy || cooldown > 0}>
            {busy ? '⏳ 보내는 중...' : cooldown > 0 ? `다시 보내기 (${cooldown}초)` : sent ? '메일 다시 보내기' : '재설정 메일 보내기'}
          </button>
        </form>
        <p className="auth-switch">
          <Link to="/login">로그인으로 돌아가기</Link>
        </p>
      </div>
    </div>
  )
}
