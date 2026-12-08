// Supabase 인증 오류를 유형별로 분류하고, 사용자에게 보여줄 안내 문구로 바꾼다.
//  - 서버 원문 메시지(err.message)는 화면에 그대로 보여주지 않는다 (시스템 정보 노출 방지)
//  - "가입되지 않은 이메일"과 "비밀번호 불일치"는 같은 문구로 안내해 계정 존재 여부가 드러나지 않게 한다
//  - 콘솔에는 오류 유형·코드·HTTP 상태만 남긴다 (비밀번호·토큰·이메일은 기록하지 않음)

export const AuthErrorType = Object.freeze({
  INVALID_CREDENTIALS: 'invalid_credentials',
  EMAIL_NOT_CONFIRMED: 'email_not_confirmed',
  CONNECTION: 'connection',
  NETWORK: 'network',
  RATE_LIMIT: 'rate_limit',
  CONFIG: 'config',
  SESSION_EXPIRED: 'session_expired',
  WEAK_PASSWORD: 'weak_password',
  SAME_PASSWORD: 'same_password',
  INVALID_EMAIL: 'invalid_email',
  VALIDATION: 'validation',
  PROVIDER_DISABLED: 'provider_disabled',
  USER_EXISTS: 'user_exists',
  EMAIL_SEND_FAILED: 'email_send_failed',
  UNKNOWN: 'unknown',
})

const T = AuthErrorType

const SESSION_CODES = new Set([
  'session_not_found',
  'session_expired',
  'refresh_token_not_found',
  'refresh_token_already_used',
  'bad_jwt',
  'no_authorization',
  'reauthentication_needed',
])

function isOffline() {
  return typeof navigator !== 'undefined' && navigator.onLine === false
}

export function classifyAuthError(error) {
  if (!error) return null
  const code = String(error.code ?? '')
  const status = Number(error.status ?? 0)
  const name = String(error.name ?? '')
  const message = String(error.message ?? '').toLowerCase()

  if (code === 'config_missing' || message.includes('invalid api key') || message.includes('no api key')) return T.CONFIG
  if (code === 'invalid_credentials' || message.includes('invalid login credentials')) return T.INVALID_CREDENTIALS
  if (code === 'email_not_confirmed' || message.includes('email not confirmed')) return T.EMAIL_NOT_CONFIRMED
  if (status === 429 || code.startsWith('over_') || message.includes('rate limit')) return T.RATE_LIMIT
  if (SESSION_CODES.has(code) || name === 'AuthSessionMissingError') return T.SESSION_EXPIRED
  if (code === 'weak_password' || name === 'AuthWeakPasswordError') return T.WEAK_PASSWORD
  if (code === 'same_password') return T.SAME_PASSWORD
  if (code === 'email_address_invalid') return T.INVALID_EMAIL
  if (code === 'validation_failed') return T.VALIDATION
  if (code === 'signup_disabled' || code === 'email_provider_disabled') return T.PROVIDER_DISABLED
  if (code === 'user_already_exists' || code === 'email_exists') return T.USER_EXISTS
  if (code === 'email_address_not_authorized' || message.includes('error sending')) return T.EMAIL_SEND_FAILED

  // fetch 자체가 실패 (서버에 닿지 못함): 브라우저가 오프라인이면 네트워크 문제, 아니면 서버 연결 문제
  const fetchFailed =
    name === 'AuthRetryableFetchError' ||
    error instanceof TypeError ||
    message.includes('failed to fetch') ||
    message.includes('networkerror') ||
    message.includes('load failed')
  if (fetchFailed && status < 500) return isOffline() ? T.NETWORK : T.CONNECTION
  if (status >= 500 || code === 'unexpected_failure' || name === 'AuthUnknownError') return T.CONNECTION
  return T.UNKNOWN
}

const MESSAGES = {
  [T.INVALID_CREDENTIALS]: '이메일 또는 비밀번호가 올바르지 않아요.',
  [T.EMAIL_NOT_CONFIRMED]: '이메일 인증이 아직 완료되지 않았어요. 가입할 때 받은 인증 메일의 링크를 눌러 주세요.',
  [T.CONNECTION]: '인증 서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.',
  [T.NETWORK]: '인터넷 연결이 끊겨 있어요. 네트워크 상태를 확인한 뒤 다시 시도해 주세요.',
  [T.RATE_LIMIT]: '요청이 너무 많아요. 잠시 후 다시 시도해 주세요.',
  [T.CONFIG]: '서비스 설정에 문제가 있어 지금은 이용할 수 없어요. 관리자에게 문의해 주세요.',
  [T.SESSION_EXPIRED]: '로그인 세션이 만료되었어요. 다시 로그인해 주세요.',
  [T.WEAK_PASSWORD]: '비밀번호가 너무 약해요. 더 길고 복잡한 비밀번호를 사용해 주세요.',
  [T.SAME_PASSWORD]: '새 비밀번호는 기존 비밀번호와 달라야 해요.',
  [T.INVALID_EMAIL]: '올바른 이메일 주소를 입력해 주세요.',
  [T.VALIDATION]: '입력한 내용을 다시 확인해 주세요.',
  [T.PROVIDER_DISABLED]: '현재 이메일 로그인·가입을 사용할 수 없어요. 관리자에게 문의해 주세요.',
  [T.USER_EXISTS]: '이미 가입된 이메일이거나 사용할 수 없는 이메일이에요. 로그인 또는 비밀번호 찾기를 이용해 주세요.',
  [T.EMAIL_SEND_FAILED]: '메일을 보내지 못했어요. 잠시 후 다시 시도하거나 관리자에게 문의해 주세요.',
}

// 같은 유형이라도 상황(context)에 따라 문구를 바꾸는 경우
const CONTEXT_MESSAGES = {
  reset_request: {
    [T.RATE_LIMIT]: '메일 발송 요청이 너무 많아요. 몇 분 뒤 다시 시도해 주세요.',
  },
  resend: {
    [T.RATE_LIMIT]: '메일 발송 요청이 너무 많아요. 몇 분 뒤 다시 시도해 주세요.',
  },
  update_password: {
    [T.SESSION_EXPIRED]: '비밀번호 재설정 링크가 만료되었어요. 비밀번호 찾기를 다시 진행해 주세요.',
  },
}

const UNKNOWN_MESSAGES = {
  login: '로그인 중 문제가 발생했어요. 잠시 후 다시 시도해 주세요.',
  signup: '회원가입 중 문제가 발생했어요. 잠시 후 다시 시도해 주세요.',
  reset_request: '재설정 메일을 요청하지 못했어요. 잠시 후 다시 시도해 주세요.',
  resend: '인증 메일을 다시 보내지 못했어요. 잠시 후 다시 시도해 주세요.',
  update_password: '비밀번호를 변경하지 못했어요. 잠시 후 다시 시도해 주세요.',
}

export function authErrorMessage(error, context = 'login') {
  const type = classifyAuthError(error) ?? T.UNKNOWN
  return (
    CONTEXT_MESSAGES[context]?.[type] ??
    MESSAGES[type] ??
    UNKNOWN_MESSAGES[context] ??
    '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.'
  )
}

// 개발자 확인용 로그: 유형·코드·상태만 남긴다
export function logAuthError(context, error) {
  if (!error) return
  console.warn(`[auth:${context}]`, {
    type: classifyAuthError(error),
    code: error.code ?? null,
    status: error.status ?? null,
    name: error.name ?? null,
  })
}

// 앱 설정(환경변수) 누락을 오류 객체처럼 다루기 위한 값
export const CONFIG_ERROR = Object.freeze({ code: 'config_missing', name: 'ConfigError' })
