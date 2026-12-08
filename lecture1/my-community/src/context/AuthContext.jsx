import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  authCodeStillInUrl,
  cleanAuthUrl,
  hadAuthCodeInUrl,
  isRecoveryMode,
  setAuthNotice,
  setRecoveryMode,
} from '../lib/authRedirect'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

// email, phone 은 공개 조회 권한이 없으므로 컬럼을 명시해서 가져온다
const USER_COLUMNS = 'id, auth_id, name, created_at, pet_name, pet_type, pet_age'

export function AuthProvider({ children }) {
  const navigate = useNavigate()
  const [session, setSession] = useState(null)
  // undefined = 아직 불러오는 중, null = 없음
  const [profile, setProfile] = useState(undefined)
  const [sessionLoading, setSessionLoading] = useState(true)
  // 비밀번호 재설정 링크로 들어온 상태 (새 비밀번호를 정하기 전까지 유지)
  const [recovery, setRecovery] = useState(isRecoveryMode)
  const hadSessionRef = useRef(false)
  const manualSignOutRef = useRef(false)

  const loadProfile = useCallback(async (authId) => {
    if (!authId) {
      setProfile(null)
      return
    }
    setProfile(undefined)
    const { data } = await supabase.from('users').select(USER_COLUMNS).eq('auth_id', authId).maybeSingle()
    setProfile(data ?? null)
  }, [])

  const endRecovery = useCallback(() => {
    setRecoveryMode(false)
    setRecovery(false)
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      // 이메일 링크의 code 교환이 실패하면 code 가 URL 에 남는다 (다른 브라우저에서 열었거나 이미 사용된 링크)
      if (hadAuthCodeInUrl() && authCodeStillInUrl() && !data.session) {
        setAuthNotice('link_invalid')
        setRecoveryMode(false)
        setRecovery(false)
        cleanAuthUrl('#/login')
        navigate('/login', { replace: true })
      }
      hadSessionRef.current = Boolean(data.session)
      setSession(data.session)
      setSessionLoading(false)
      loadProfile(data.session?.user.id)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession)
      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryMode(true)
        setRecovery(true)
        navigate('/reset-password', { replace: true })
      }
      if (event === 'SIGNED_OUT') {
        // 직접 로그아웃하지 않았는데 세션이 사라짐 = 토큰 갱신 실패(만료) 또는 다른 탭에서 로그아웃
        if (hadSessionRef.current && !manualSignOutRef.current) setAuthNotice('session_expired')
        manualSignOutRef.current = false
        setRecoveryMode(false)
        setRecovery(false)
      }
      hadSessionRef.current = Boolean(newSession)
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED' || event === 'PASSWORD_RECOVERY') {
        // 콜백 안에서 바로 await 하면 교착될 수 있어 다음 틱으로 미룬다
        setTimeout(() => loadProfile(newSession?.user.id), 0)
      }
    })
    return () => sub.subscription.unsubscribe()
  }, [loadProfile, navigate])

  // onClick={signOut} 처럼 이벤트 객체가 넘어와도 기본(global) 로그아웃으로 처리
  const signOut = useCallback(async (scope) => {
    manualSignOutRef.current = true
    const { error } = await supabase.auth.signOut({ scope: scope === 'local' ? 'local' : 'global' })
    // 서버 오류로 실패해도 이 브라우저의 세션은 반드시 지운다
    if (error) await supabase.auth.signOut({ scope: 'local' })
  }, [])

  const user = session?.user ?? null
  const value = {
    session,
    user,
    profile: profile ?? null, // users 테이블 행 (profile.id 가 posts.user_id 와 연결됨)
    loading: sessionLoading || (user !== null && profile === undefined),
    recovery,
    endRecovery,
    signOut,
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
