import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PasswordInput from '../components/PasswordInput'
import { useAuth } from '../context/AuthContext'
import { authErrorMessage, logAuthError } from '../lib/authErrors'
import { setAuthNotice } from '../lib/authRedirect'
import { supabase } from '../lib/supabase'

const MIN_LENGTH = 6

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const { user, loading, recovery, endRecovery, signOut } = useAuth()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const busyRef = useRef(false)

  if (done) return <p className="loading">✅ 비밀번호가 변경되었어요. 로그인 화면으로 이동합니다...</p>
  if (loading) return <p className="loading">🐾 확인하는 중...</p>

  // 재설정 링크(복구 세션) 없이 들어온 경우
  if (!user || !recovery) {
    return (
      <div className="auth-page">
        <div className="card auth-card form">
          <h1 className="auth-title">🔑 비밀번호 재설정</h1>
          <p className="notice auth-notice-error">
            비밀번호 재설정 링크가 유효하지 않거나 만료되었어요. 비밀번호 찾기에서 메일을 다시 요청해 주세요.
          </p>
          <Link to="/forgot-password" className="btn btn-primary btn-block">비밀번호 찾기</Link>
          <div className="auth-links">
            <Link to="/login" className="text-link">로그인으로 돌아가기</Link>
          </div>
        </div>
      </div>
    )
  }

  const mismatch = confirm !== '' && password !== confirm

  async function submit(e) {
    e.preventDefault()
    if (busyRef.current) return
    setError('')
    if (password.length < MIN_LENGTH) return setError(`비밀번호는 ${MIN_LENGTH}자 이상이어야 해요.`)
    if (password !== confirm) return setError('비밀번호가 서로 일치하지 않아요.')

    busyRef.current = true
    setBusy(true)
    let err = null
    try {
      ;({ error: err } = await supabase.auth.updateUser({ password }))
    } catch (thrown) {
      err = thrown
    }
    if (err) {
      busyRef.current = false
      setBusy(false)
      logAuthError('update_password', err)
      return setError(authErrorMessage(err, 'update_password'))
    }
    setPassword('')
    setConfirm('')
    // 변경 완료 → 모든 기기에서 로그아웃 후 새 비밀번호로 다시 로그인
    setAuthNotice('password_updated')
    setDone(true)
    endRecovery()
    await signOut('global')
    navigate('/login', { replace: true })
  }

  return (
    <div className="auth-page">
      <form className="card auth-card form" onSubmit={submit} aria-busy={busy}>
        <h1 className="auth-title">🔑 새 비밀번호 설정</h1>
        <p className="muted center">새로 사용할 비밀번호를 입력해 주세요.</p>
        <fieldset className="auth-fields" disabled={busy}>
          <label className="field">
            <span>새 비밀번호 ({MIN_LENGTH}자 이상)</span>
            <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} required minLength={MIN_LENGTH} autoComplete="new-password" />
          </label>
          <label className="field">
            <span>새 비밀번호 확인</span>
            <PasswordInput value={confirm} onChange={(e) => setConfirm(e.target.value)} required autoComplete="new-password" />
          </label>
        </fieldset>
        {confirm !== '' && (
          <p className={mismatch ? 'pw-match bad' : 'pw-match ok'} aria-live="polite">
            {mismatch ? '비밀번호가 일치하지 않아요.' : '비밀번호가 일치해요. ✓'}
          </p>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn btn-primary btn-block" disabled={busy || mismatch}>
          {busy ? '⏳ 변경 중...' : '비밀번호 변경'}
        </button>
      </form>
    </div>
  )
}
