import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * About Me 전용 Supabase 연결.
 * - 공개(publishable/anon) 키만 쓴다. 서버 전용 키(secret / service_role)는 거부한다.
 * - 환경변수가 없으면 null → 브라우저(localStorage) 모드로 동작한다.
 * 데이터 쓰기 권한은 DB 의 RLS(about_me_admins 에 등록된 사용자만)로 막는다.
 */
const url = (import.meta.env.VITE_SUPABASE_URL ?? '').trim()
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? '').trim()

function isServerOnlyKey(k: string) {
  if (k.startsWith('sb_secret_')) return true
  const parts = k.split('.')
  if (parts.length !== 3) return false
  try {
    return JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'))).role === 'service_role'
  } catch {
    return false
  }
}

const configError = !url || !key ? null : !/^https:\/\/[^\s/]+/.test(url) ? 'invalid_url' : isServerOnlyKey(key) ? 'server_key' : null
if (configError) console.error(`[about-me] Supabase 설정 오류(${configError}). 브라우저 저장 모드로 동작합니다.`)

export const supabase: SupabaseClient | null =
  url && key && !configError
    ? createClient(url, key, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'about-me/auth' },
      })
    : null

const TABLE = 'about_me_documents'
/** 언어별 문서: 'main' = 한국어(기존), 'en' = 영문. RLS 정책은 id 와 상관없이 같다 */
export const docIdOf = (lang: 'ko' | 'en') => (lang === 'en' ? 'en' : 'main')

export interface RemoteDoc {
  data: unknown
  updatedAt: string
}

/** 공개 문서를 읽는다. 아직 저장된 적이 없으면 null */
export async function fetchRemote(DOC_ID: string): Promise<RemoteDoc | null> {
  if (!supabase) return null
  const { data, error } = await supabase.from(TABLE).select('data, updated_at').eq('id', DOC_ID).maybeSingle()
  if (error) throw new Error(`데이터를 불러오지 못했어요: ${error.message}`)
  return data ? { data: data.data, updatedAt: data.updated_at as string } : null
}

export class ConflictError extends Error {}

/**
 * 관리자 저장. 다른 곳에서 먼저 저장했으면(updated_at 불일치) ConflictError.
 * expected 가 null 이면 아직 문서가 없다는 뜻 → insert
 */
export async function saveRemote(DOC_ID: string, payload: unknown, expected: string | null): Promise<string> {
  if (!supabase) throw new Error('Supabase 가 설정되지 않았어요.')
  if (expected === null) {
    const { data, error } = await supabase.from(TABLE).insert({ id: DOC_ID, data: payload }).select('updated_at').single()
    if (error) {
      if (error.code === '23505') throw new ConflictError('다른 곳에서 먼저 저장했어요.')
      throw new Error(permissionHint(error.message))
    }
    return data.updated_at as string
  }
  const { data, error } = await supabase
    .from(TABLE)
    .update({ data: payload })
    .eq('id', DOC_ID)
    .eq('updated_at', expected)
    .select('updated_at')
  if (error) throw new Error(permissionHint(error.message))
  if (!data.length) throw new ConflictError('다른 기기나 탭에서 먼저 저장된 내용이 있어요.')
  return data[0].updated_at as string
}

function permissionHint(message: string) {
  return /row-level security|permission|42501/i.test(message)
    ? '저장 권한이 없어요. 관리자 계정으로 로그인했는지 확인해 주세요.'
    : `저장하지 못했어요: ${message}`
}

export async function checkIsAdmin(): Promise<boolean> {
  if (!supabase) return false
  const { data, error } = await supabase.rpc('about_me_is_admin')
  if (error) {
    console.error('[about-me] 관리자 확인 실패', error.message)
    return false
  }
  return data === true
}

/** 공개 문서가 다른 곳에서 저장되면 updated_at 을 알려 준다. 구독 해제 함수를 돌려준다 */
export function subscribeRemote(DOC_ID: string, onChange: (updatedAt: string) => void): () => void {
  const client = supabase
  if (!client) return () => {}
  const channel = client
    .channel(`about-me-doc-${DOC_ID}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: TABLE, filter: `id=eq.${DOC_ID}` }, (payload) => {
      const at = (payload.new as { updated_at?: string } | null)?.updated_at
      if (at) onChange(at)
    })
    .subscribe()
  return () => {
    void client.removeChannel(channel)
  }
}

const BUCKET = 'about-me'

/**
 * 관리자 이미지 업로드 (Supabase Storage, 공개 버킷 about-me). 공개 URL 을 돌려준다.
 * 버킷·정책은 supabase/migrations/002_home_storage_realtime.sql 로 만든다.
 */
export async function uploadImage(blob: Blob, folder: 'profile' | 'projects'): Promise<string> {
  if (!supabase) throw new Error('Supabase 가 설정되지 않았어요.')
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000', upsert: false })
  if (error) {
    if (/bucket not found/i.test(error.message)) throw new Error('이미지 저장소(about-me 버킷)가 아직 없어요. 002 SQL 을 실행해 주세요.')
    throw new Error(permissionHint(error.message))
  }
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}
