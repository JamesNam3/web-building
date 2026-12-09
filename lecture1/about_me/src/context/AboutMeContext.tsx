import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import type { AboutMeData } from '../data/types'
import { validatePortfolio } from '../lib/portfolio'
import { pruneProjectLinks } from '../lib/skills'
import { cacheStored, coerceAboutMe, defaultsOf, loadStored, parseAboutMeJson, saveStored } from '../lib/storage'
import type { Lang } from '../i18n'
import { DATA_VERSION } from '../data/aboutMeData'
import { checkIsAdmin, ConflictError, docIdOf, fetchRemote, saveRemote, subscribeRemote, supabase } from '../lib/supabase'

/**
 * About Me 와 Home 이 함께 쓰는 단일 데이터 저장소.
 *  - saved : 저장된 값. 방문자 화면은 항상 이것을 보여 준다.
 *  - draft : 편집 모드에서 고치는 임시 값. "저장"을 눌러야 saved 로 옮겨진다.
 *
 * 저장소
 *  - Supabase 가 설정되어 있으면(backend: 'supabase') DB 가 원본이다. 읽기는 누구나, 쓰기는 관리자만(RLS).
 *    편집 모드는 관리자로 로그인했을 때만 열린다.
 *  - 설정이 없으면(backend: 'local') 예전처럼 ?edit=1 + 이 브라우저(localStorage)에만 저장한다.
 */
export type Backend = 'supabase' | 'local'
export type SyncState = 'idle' | 'loading' | 'ready' | 'error'

interface AboutMeContextValue {
  data: AboutMeData
  saved: AboutMeData
  draft: AboutMeData
  editMode: boolean
  dirty: boolean
  savedAt: string | null
  backend: Backend
  sync: SyncState
  syncError: string
  session: Session | null
  isAdmin: boolean
  /** 관리자 확인이 끝났는지 */
  authReady: boolean
  /** Supabase 에 아직 문서가 없다 → 변경이 없어도 첫 저장을 허용 */
  needsInitialSave: boolean
  /** 서버 데이터가 예전 형식(버전)이라, 화면에만 새 형식이 적용된 상태 → 한 번 저장해야 서버에 반영 */
  needsMigrationSave: boolean
  /** 첫 데이터가 준비됐는지 (서버 모드에서 캐시도 없이 불러오는 중이면 false → Skeleton) */
  hydrated: boolean
  /** 편집 중에 다른 곳에서 저장된 새 버전이 있음 */
  remoteChanged: boolean
  update: (recipe: (draft: AboutMeData) => AboutMeData) => void
  /** 실패하면 Error 를 던진다 */
  save: () => Promise<void>
  discard: () => void
  resetToDefaults: () => void
  importJson: (text: string) => void
  exportJson: () => string
  enterEditMode: () => void
  exitEditMode: () => void
  reloadRemote: () => Promise<void>
  signIn: (email: string, password: string) => Promise<boolean>
  signOut: () => Promise<void>
}

const AboutMeContext = createContext<AboutMeContextValue | null>(null)
const EDIT_FLAG = 'about-me/edit-mode'
const backend: Backend = supabase ? 'supabase' : 'local'

function readEditFlag(search: string) {
  const param = new URLSearchParams(search).get('edit')
  if (param === '1') sessionStorage.setItem(EDIT_FLAG, '1')
  if (param === '0') sessionStorage.removeItem(EDIT_FLAG)
  return sessionStorage.getItem(EDIT_FLAG) === '1'
}

/** lang 별로 데이터(서버 문서·브라우저 캐시·기본값)가 따로다. 언어가 바뀌면 main.tsx 에서 Provider 를 새로 만든다 */
export function AboutMeProvider({ lang = 'ko', children }: { lang?: Lang; children: ReactNode }) {
  const location = useLocation()
  const navigate = useNavigate()
  const [aboutMeData] = useState(() => defaultsOf(lang))
  const [docId] = useState(() => docIdOf(lang))
  const [initial] = useState(() => loadStored(lang))
  const [saved, setSaved] = useState<AboutMeData>(initial?.data ?? aboutMeData)
  const [draft, setDraft] = useState<AboutMeData>(initial?.data ?? aboutMeData)
  const [savedAt, setSavedAt] = useState<string | null>(initial?.savedAt ?? null)
  const [editFlag, setEditFlag] = useState(() => readEditFlag(location.search))
  const [sync, setSync] = useState<SyncState>(backend === 'supabase' ? 'loading' : 'idle')
  const [syncError, setSyncError] = useState('')
  const [session, setSession] = useState<Session | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [authReady, setAuthReady] = useState(backend === 'local')
  /** 서버 문서의 updated_at (충돌 감지용). 문서가 없으면 null */
  const remoteVersion = useRef<string | null>(null)
  const [remoteMissing, setRemoteMissing] = useState(false)
  const [remoteOutdated, setRemoteOutdated] = useState(false)
  const [remoteChanged, setRemoteChanged] = useState(false)
  const hadCache = useRef(!!initial)

  const editMode = backend === 'supabase' ? isAdmin && editFlag : editFlag

  useEffect(() => {
    setEditFlag(readEditFlag(location.search))
  }, [location.search])

  const dirty = useMemo(() => JSON.stringify(saved) !== JSON.stringify(draft), [saved, draft])
  const dirtyRef = useRef(dirty)
  dirtyRef.current = dirty

  // ── 서버 데이터 불러오기 ──
  const reloadRemote = useCallback(async () => {
    if (backend !== 'supabase') return
    setSync('loading')
    try {
      const doc = await fetchRemote(docId)
      remoteVersion.current = doc?.updatedAt ?? null
      setRemoteMissing(!doc)
      const rawVersion = (doc?.data as { version?: unknown } | null | undefined)?.version
      setRemoteOutdated(!!doc && (typeof rawVersion !== 'number' || rawVersion < DATA_VERSION))
      if (doc) {
        const remote = coerceAboutMe(doc.data, lang)
        if (!remote) throw new Error('서버 데이터 형식이 올바르지 않아요.')
        setSaved(remote)
        // 편집 중인 내용이 없을 때만 draft 도 교체 (작업 중인 변경을 덮지 않도록)
        if (!dirtyRef.current) setDraft(remote)
        setSavedAt(doc.updatedAt)
        cacheStored(remote, doc.updatedAt, lang)
        if (!dirtyRef.current) setRemoteChanged(false)
      }
      setSyncError('')
      setSync('ready')
    } catch (e) {
      setSyncError(e instanceof Error ? e.message : '데이터를 불러오지 못했어요.')
      setSync('error')
    }
  }, [docId, lang])

  useEffect(() => {
    void reloadRemote()
  }, [reloadRemote])

  // ── 다른 기기·탭에서 저장한 공개 데이터 자동 반영 ──
  // Realtime(002 SQL 적용 시) + 탭으로 돌아올 때 1분에 한 번 다시 확인 (Realtime 이 꺼져 있어도 동작)
  useEffect(() => {
    if (backend !== 'supabase') return
    const onRemote = (updatedAt: string) => {
      if (updatedAt === remoteVersion.current) return // 내가 방금 저장한 것
      if (dirtyRef.current) setRemoteChanged(true) // 편집 중인 내용은 덮지 않고 알림만
      else void reloadRemote()
    }
    const unsubscribe = subscribeRemote(docId, onRemote)
    let last = Date.now()
    const onVisible = () => {
      if (document.visibilityState !== 'visible' || Date.now() - last < 60_000) return
      last = Date.now()
      if (!dirtyRef.current) void reloadRemote()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      unsubscribe()
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [reloadRemote, docId])

  // ── 로그인 상태와 관리자 여부 ──
  useEffect(() => {
    if (!supabase) return
    let alive = true
    const apply = async (s: Session | null) => {
      setSession(s)
      const admin = s ? await checkIsAdmin() : false
      if (!alive) return
      setIsAdmin(admin)
      setAuthReady(true)
    }
    supabase.auth.getSession().then(({ data }) => apply(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      // 토큰 갱신마다 관리자 확인을 다시 할 필요는 없다
      if (event === 'TOKEN_REFRESHED') return setSession(s)
      // 콜백 안에서 Supabase 호출을 바로 하면 교착될 수 있어 다음 틱으로 미룬다
      setTimeout(() => void apply(s), 0)
    })
    return () => {
      alive = false
      sub.subscription.unsubscribe()
    }
  }, [])

  // 저장하지 않은 변경이 있으면 새로고침/닫기 전에 확인
  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])

  const update = useCallback((recipe: (d: AboutMeData) => AboutMeData) => setDraft((d) => recipe(d)), [])

  const save = useCallback(async () => {
    const next = pruneProjectLinks(draft)
    // 입력값 검증 → 실패하면 저장하지 않고 draft 는 그대로 둔다
    const problems = validatePortfolio(next)
    if (problems.length) throw new Error(`저장 전에 확인해 주세요: ${problems.join(' ')}`)
    if (backend === 'supabase') {
      try {
        const at = await saveRemote(docId, next, remoteVersion.current)
        remoteVersion.current = at
        setRemoteMissing(false)
        setRemoteOutdated(false)
        setRemoteChanged(false)
        setSaved(next)
        setDraft(next)
        setSavedAt(at)
        cacheStored(next, at, lang)
      } catch (e) {
        if (e instanceof ConflictError)
          throw new Error(`${e.message} 지금 내용을 JSON으로 내보내 두고, 새로고침해서 최신 내용을 확인한 뒤 다시 반영해 주세요.`)
        throw e
      }
      return
    }
    const payload = saveStored(next, lang)
    setSaved(next)
    setDraft(next)
    setSavedAt(payload.savedAt)
  }, [draft, docId, lang])

  const discard = useCallback(() => setDraft(saved), [saved])
  const resetToDefaults = useCallback(() => setDraft(aboutMeData), [aboutMeData])
  const importJson = useCallback((text: string) => setDraft(parseAboutMeJson(text, lang)), [lang])
  const exportJson = useCallback(() => JSON.stringify({ savedAt: new Date().toISOString(), data: draft }, null, 2), [draft])

  const setEditParam = useCallback(
    (on: boolean, pathname = location.pathname) => {
      const params = new URLSearchParams(location.search)
      if (on) params.set('edit', '1')
      else params.delete('edit')
      const qs = params.toString()
      navigate({ pathname, search: qs ? `?${qs}` : '' }, { replace: true })
    },
    [location.pathname, location.search, navigate],
  )

  const enterEditMode = useCallback(() => {
    sessionStorage.setItem(EDIT_FLAG, '1')
    setEditFlag(true)
  }, [])

  const exitEditMode = useCallback(() => {
    sessionStorage.removeItem(EDIT_FLAG)
    setDraft(saved)
    setEditFlag(false)
    setEditParam(false)
  }, [saved, setEditParam])

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) throw new Error('Supabase 가 설정되지 않았어요.')
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (error) throw new Error(/invalid login/i.test(error.message) ? '이메일 또는 비밀번호가 올바르지 않아요.' : error.message)
    setSession(data.session)
    const admin = await checkIsAdmin()
    setIsAdmin(admin)
    setAuthReady(true)
    return admin
  }, [])

  const signOut = useCallback(async () => {
    sessionStorage.removeItem(EDIT_FLAG)
    setEditFlag(false)
    setDraft(saved)
    await supabase?.auth.signOut()
    setIsAdmin(false)
  }, [saved])

  const value = useMemo<AboutMeContextValue>(
    () => ({
      data: editMode ? draft : saved,
      saved,
      draft,
      editMode,
      dirty,
      savedAt,
      backend,
      sync,
      syncError,
      session,
      isAdmin,
      authReady,
      needsInitialSave: backend === 'supabase' && sync === 'ready' && remoteMissing,
      needsMigrationSave: backend === 'supabase' && sync === 'ready' && remoteOutdated,
      hydrated: backend === 'local' || hadCache.current || sync === 'ready' || sync === 'error',
      remoteChanged,
      update,
      save,
      discard,
      resetToDefaults,
      importJson,
      exportJson,
      enterEditMode,
      exitEditMode,
      reloadRemote,
      signIn,
      signOut,
    }),
    [editMode, draft, saved, dirty, savedAt, sync, syncError, session, isAdmin, authReady, remoteMissing, remoteOutdated, remoteChanged, update, save, discard, resetToDefaults, importJson, exportJson, enterEditMode, exitEditMode, reloadRemote, signIn, signOut],
  )

  return <AboutMeContext.Provider value={value}>{children}</AboutMeContext.Provider>
}

export function useAboutMe() {
  const ctx = useContext(AboutMeContext)
  if (!ctx) throw new Error('useAboutMe 는 AboutMeProvider 안에서만 쓸 수 있어요.')
  return ctx
}
