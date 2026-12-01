import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { USER_PUBLIC_COLUMNS, supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  // undefined = 불러오는 중, null = 없음
  const [profile, setProfile] = useState(undefined)
  const [sessionLoading, setSessionLoading] = useState(true)
  const authIdRef = useRef(undefined)

  const loadProfile = useCallback(async (authId) => {
    if (!authId) {
      setProfile(null)
      return
    }
    const { data } = await supabase.from('users').select(USER_PUBLIC_COLUMNS).eq('auth_id', authId).maybeSingle()
    setProfile(data ?? null)
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const authId = data.session?.user.id ?? null
      setSession(data.session)
      setSessionLoading(false)
      if (authId !== authIdRef.current || authId === null) {
        authIdRef.current = authId
        loadProfile(authId)
      }
    })
    const { data: sub } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession)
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
  }, [loadProfile])

  const user = session?.user ?? null
  const value = {
    user,
    // users 테이블 행 (profile.id 가 posts.user_id / comments.user_id 와 연결됨)
    profile: profile ?? null,
    loading: sessionLoading || (user !== null && profile === undefined),
    refreshProfile: () => loadProfile(user?.id),
    signOut: () => supabase.auth.signOut({ scope: 'local' }),
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
