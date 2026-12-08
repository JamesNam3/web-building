// 이메일 링크(회원가입 인증 · 비밀번호 재설정)로 앱에 돌아왔을 때의 처리
//
// GitHub Pages 는 HashRouter(#/...)를 쓰므로 Supabase 링크의 돌아올 주소(redirectTo)에는
// 해시를 넣지 않고 앱 루트(…/web-building/mini_sns/)만 지정한다.
//   성공: …/mini_sns/?code=XXXX         → supabase-js(PKCE)가 code 를 세션으로 교환하고 URL 에서 지운다
//   실패: …/mini_sns/?error=…&error_code=otp_expired  (또는 #error=… 형태)
// 비밀번호 재설정 링크인지는 재설정을 요청한 브라우저에 저장된 PKCE code-verifier 값
// ("…/PASSWORD_RECOVERY")로 판별하고, 교환 후 supabase-js 가 PASSWORD_RECOVERY 이벤트도 보낸다.

const NOTICE_KEY = 'mn-auth-notice'
const RECOVERY_KEY = 'mn-pw-recovery'

let hadAuthCode = false

function safeSession(fn) {
  try {
    return fn(window.sessionStorage)
  } catch {
    return null
  }
}

/** 앱 루트 주소 (이메일 링크가 돌아올 곳). Supabase Redirect URLs 에 등록되어 있어야 한다 */
export function authRedirectUrl() {
  return window.location.origin + import.meta.env.BASE_URL
}

export function setAuthNotice(key) {
  safeSession((s) => s.setItem(NOTICE_KEY, key))
}
export function peekAuthNotice() {
  return safeSession((s) => s.getItem(NOTICE_KEY))
}
export function clearAuthNotice() {
  safeSession((s) => s.removeItem(NOTICE_KEY))
}

export function setRecoveryMode(on) {
  safeSession((s) => (on ? s.setItem(RECOVERY_KEY, '1') : s.removeItem(RECOVERY_KEY)))
}
export function isRecoveryMode() {
  return safeSession((s) => s.getItem(RECOVERY_KEY)) === '1'
}

/** 페이지 첫 로드 때 code 가 URL 에 있었는지 (code 교환 실패 판별용) */
export function hadAuthCodeInUrl() {
  return hadAuthCode
}
export function authCodeStillInUrl() {
  return new URLSearchParams(window.location.search).has('code')
}
/** ?code=… / ?error=… 를 지우고 해시 경로로 이동 (새로고침 시 재처리 방지) */
export function cleanAuthUrl(hashPath = '#/login') {
  window.history.replaceState(null, '', window.location.pathname + hashPath)
}

function hasRecoveryVerifier() {
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i)
      if (k?.endsWith('-code-verifier') && window.localStorage.getItem(k)?.includes('/PASSWORD_RECOVERY')) return true
    }
  } catch {
    // localStorage 를 쓸 수 없는 환경
  }
  return false
}

/** supabase 클라이언트를 만들기 전에 한 번 호출한다 */
export function captureAuthRedirect() {
  if (typeof window === 'undefined') return
  const query = new URLSearchParams(window.location.search)
  const hash = window.location.hash
  // "#/login" 같은 라우터 해시가 아닌 "#error=…" 형태만 파라미터로 읽는다
  const hashParams = hash && !hash.startsWith('#/') ? new URLSearchParams(hash.slice(1)) : null
  const get = (k) => query.get(k) ?? hashParams?.get(k) ?? null

  const errorCode = get('error_code') ?? get('error')
  if (errorCode) {
    setAuthNotice(errorCode === 'otp_expired' ? 'link_expired' : 'link_invalid')
    setRecoveryMode(false)
    cleanAuthUrl('#/login')
    return
  }

  hadAuthCode = query.has('code')
  if (hadAuthCode && hasRecoveryVerifier()) setRecoveryMode(true)
}

export const AUTH_NOTICES = {
  link_expired: { tone: 'error', text: '이메일 링크가 만료되었어요. 필요한 경우 다시 요청해 주세요.' },
  link_invalid: {
    tone: 'error',
    text: '이메일 링크가 유효하지 않거나 이미 사용되었어요. 메일을 요청한 브라우저에서 링크를 열었는지 확인하고, 필요하면 다시 요청해 주세요.',
  },
  session_expired: { tone: 'error', text: '로그인 세션이 만료되었거나 로그아웃되었어요. 다시 로그인해 주세요.' },
  password_updated: { tone: 'ok', text: '비밀번호가 변경되었어요. 새 비밀번호로 로그인해 주세요. 🐾' },
}
