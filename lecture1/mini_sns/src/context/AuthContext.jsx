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
import { USER_PUBLIC_COLUMNS, supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const navigate = useNavigate()
  const [session, setSession] = useState(null)
  // undefined = 불러오는 중, null = 없음
  const [profile, setProfile] = useState(undefined)
  const [sessionLoading, setSessionLoading] = useState(true)
  // 비밀번호 재설정 링크로 들어온 상태 (새 비밀번호를 정하기 전까지 유지)
  const [recovery, setRecovery] = useState(isRecoveryMode)
  const authIdRef = useRef(undefined)
  const hadSessionRef = useRef(false)
  const manualSignOutRef = useRef(false)

  const loadProfile = useCallback(async (authId) => {
    if (!authId) {
      setProfile(null)
      return
    }
    const { data } = await supabase.from('users').select(USER_PUBLIC_COLUMNS).eq('auth_id', authId).maybeSingle()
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
      const authId = data.session?.user.id ?? null
      hadSessionRef.current = Boolean(data.session)
      setSession(data.session)
      setSessionLoading(false)
      if (authId !== authIdRef.current || authId === null) {
        authIdRef.current = authId
        loadProfile(authId)
      }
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
      const authId = newSession?.user.id ?? null
      // 탭 포커스 등으로 같은 사용자의 SIGNED_IN 이 다시 와도 작성 중인 화면이 초기화되지 않도록
      // 사용자가 실제로 바뀐 경우에만 프로필을 다시 불러온다
      if (authId !== authIdRef.current) {
        authIdRef.current = authId
        if (authId) setProfile(undefined)
        // 콜백 안에서 바로 Supabase 호출을 await 하면 교착될 수 있어 다음 틱으로 미룬다
        setTimeout(() => loadProfile(authId), 0)
      }
    })
    return () => sub.subscription.unsubscribe()
  }, [loadProfile, navigate])

  const signOut = useCallback(async (scope = 'local') => {
    manualSignOutRef.current = true
    const { error } = await supabase.auth.signOut({ scope: typeof scope === 'string' ? scope : 'local' })
    // 전체 로그아웃(global)이 서버 오류로 실패해도 이 브라우저의 세션은 반드시 지운다
    if (error) await supabase.auth.signOut({ scope: 'local' })
  }, [])

  const user = session?.user ?? null
  const value = {
    user,
    // users 테이블 행 (profile.id 가 posts.user_id / comments.user_id 와 연결됨)
    profile: profile ?? null,
    loading: sessionLoading || (user !== null && profile === undefined),
    recovery,
    endRecovery,
    refreshProfile: () => loadProfile(user?.id),
    signOut,
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
