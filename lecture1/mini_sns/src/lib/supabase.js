import { createClient } from '@supabase/supabase-js'
import { captureAuthRedirect } from './authRedirect'

const url = (import.meta.env.VITE_SUPABASE_URL ?? '').trim()
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? '').trim()

// 서버 전용 키(secret / service_role)가 프런트엔드에 들어오면 사용을 거부한다
function isServerOnlyKey(k) {
  if (k.startsWith('sb_secret_')) return true
  const parts = k.split('.')
  if (parts.length !== 3) return false
  try {
    return JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'))).role === 'service_role'
  } catch {
    return false
  }
}

/** null 이면 정상, 아니면 'missing' | 'invalid_url' | 'server_key' */
export const supabaseConfigError =
  !url || !key ? 'missing' : !/^https?:\/\/[^\s/]+/.test(url) ? 'invalid_url' : isServerOnlyKey(key) ? 'server_key' : null
export const isSupabaseConfigured = supabaseConfigError === null

if (!isSupabaseConfigured) {
  // 화면이 하얗게 멈추지 않도록 예외 대신 로그만 남기고, 로그인 화면에서 설정 오류로 안내한다
  console.error(
    `[supabase] 환경변수 설정 오류(${supabaseConfigError}): .env.local 또는 배포 워크플로의 VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY 를 확인하세요.`,
  )
}

// 이메일 링크로 돌아온 경우의 URL 상태를 클라이언트 생성(=URL 처리) 전에 기록
captureAuthRedirect()

// PKCE: 이메일 링크가 ?code= 로 돌아와 HashRouter(#/...)와 충돌하지 않음
// 세션은 localStorage 에 저장되어 새로고침 후에도 유지되고, 토큰은 자동 갱신된다
export const supabase = createClient(
  isSupabaseConfigured ? url : 'https://supabase-not-configured.invalid',
  isSupabaseConfigured ? key : 'not-configured',
  { auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } },
)

// 공개 조회가 허용된 users 컬럼 (email / phone / password 는 조회 불가)
export const USER_PUBLIC_COLUMNS =
  'id, auth_id, username, display_name, bio, profile_image_url, pet_name, pet_type, pet_age, created_at'
