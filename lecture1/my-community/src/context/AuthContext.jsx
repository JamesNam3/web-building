import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

// email, phone 은 공개 조회 권한이 없으므로 컬럼을 명시해서 가져온다
const USER_COLUMNS = 'id, auth_id, name, created_at, pet_name, pet_type, pet_age'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  // undefined = 아직 불러오는 중, null = 없음
  const [profile, setProfile] = useState(undefined)
  const [sessionLoading, setSessionLoading] = useState(true)

  const loadProfile = useCallback(async (authId) => {
    if (!authId) {
      setProfile(null)
      return
    }
    setProfile(undefined)
    const { data } = await supabase.from('users').select(USER_COLUMNS).eq('auth_id', authId).maybeSingle()
    setProfile(data ?? null)
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setSessionLoading(false)
      loadProfile(data.session?.user.id)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession)
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED') {
        // 콜백 안에서 바로 await 하면 교착될 수 있어 다음 틱으로 미룬다
        setTimeout(() => loadProfile(newSession?.user.id), 0)
      }
    })
    return () => sub.subscription.unsubscribe()
  }, [loadProfile])

  const user = session?.user ?? null
  const value = {
    session,
    user,
    profile: profile ?? null, // users 테이블 행 (profile.id 가 posts.user_id 와 연결됨)
    loading: sessionLoading || (user !== null && profile === undefined),
    signOut: () => supabase.auth.signOut(),
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
