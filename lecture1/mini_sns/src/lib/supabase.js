import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !key) {
  throw new Error('.env.local 파일에 VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY를 설정해 주세요.')
}

// PKCE: 이메일 인증 링크가 ?code= 로 돌아와 HashRouter(#/...)와 충돌하지 않음
export const supabase = createClient(url, key, { auth: { flowType: 'pkce' } })

// 공개 조회가 허용된 users 컬럼 (email / phone / password 는 조회 불가)
export const USER_PUBLIC_COLUMNS =
  'id, auth_id, username, display_name, bio, profile_image_url, pet_name, pet_type, pet_age, created_at'
