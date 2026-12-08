import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { aboutMeData } from '../data/aboutMeData'
import type { AboutMeData } from '../data/types'
import { loadStored, parseAboutMeJson, saveStored } from '../lib/storage'

/**
 * About Me 와 Home 이 함께 쓰는 단일 데이터 저장소.
 *  - saved : 영구 저장된 값 (localStorage). 방문자 화면은 항상 이것을 보여 준다.
 *  - draft : 편집 모드에서 고치는 임시 값. "저장"을 눌러야 saved 로 옮겨진다.
 */
interface AboutMeContextValue {
  /** 화면에 그릴 데이터 (편집 모드면 draft, 아니면 saved) */
  data: AboutMeData
  saved: AboutMeData
  draft: AboutMeData
  editMode: boolean
  dirty: boolean
  savedAt: string | null
  update: (recipe: (draft: AboutMeData) => AboutMeData) => void
  save: () => void
  discard: () => void
  resetToDefaults: () => void
  importJson: (text: string) => void
  exportJson: () => string
  exitEditMode: () => void
}

const AboutMeContext = createContext<AboutMeContextValue | null>(null)
const EDIT_FLAG = 'about-me/edit-mode'

function readEditFlag(search: string) {
  const param = new URLSearchParams(search).get('edit')
  if (param === '1') sessionStorage.setItem(EDIT_FLAG, '1')
  if (param === '0') sessionStorage.removeItem(EDIT_FLAG)
  return sessionStorage.getItem(EDIT_FLAG) === '1'
}

export function AboutMeProvider({ children }: { children: ReactNode }) {
  const location = useLocation()
  const navigate = useNavigate()
  const [initial] = useState(() => loadStored())
  const [saved, setSaved] = useState<AboutMeData>(initial?.data ?? aboutMeData)
  const [draft, setDraft] = useState<AboutMeData>(initial?.data ?? aboutMeData)
  const [savedAt, setSavedAt] = useState<string | null>(initial?.savedAt ?? null)
  const [editMode, setEditMode] = useState(() => readEditFlag(location.search))

  // ?edit=1 로 들어오면 편집 모드 (탭을 닫기 전까지 유지)
  useEffect(() => {
    setEditMode(readEditFlag(location.search))
  }, [location.search])

  const dirty = useMemo(() => JSON.stringify(saved) !== JSON.stringify(draft), [saved, draft])

  // 저장하지 않은 변경이 있으면 새로고침/닫기 전에 확인
  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])

  const update = useCallback((recipe: (d: AboutMeData) => AboutMeData) => setDraft((d) => recipe(d)), [])

  /** 실패하면 Error 를 던진다 (호출한 쪽에서 안내) */
  const save = useCallback(() => {
    const payload = saveStored(draft)
    setSaved(draft)
    setSavedAt(payload.savedAt)
  }, [draft])

  const discard = useCallback(() => setDraft(saved), [saved])
  const resetToDefaults = useCallback(() => setDraft(aboutMeData), [])
  const importJson = useCallback((text: string) => setDraft(parseAboutMeJson(text)), [])
  const exportJson = useCallback(
    () => JSON.stringify({ savedAt: new Date().toISOString(), data: draft }, null, 2),
    [draft],
  )

  const exitEditMode = useCallback(() => {
    sessionStorage.removeItem(EDIT_FLAG)
    setDraft(saved)
    setEditMode(false)
    const params = new URLSearchParams(location.search)
    params.delete('edit')
    const qs = params.toString()
    navigate({ pathname: location.pathname, search: qs ? `?${qs}` : '' }, { replace: true })
  }, [saved, location.pathname, location.search, navigate])

  const value = useMemo<AboutMeContextValue>(
    () => ({
      data: editMode ? draft : saved,
      saved,
      draft,
      editMode,
      dirty,
      savedAt,
      update,
      save,
      discard,
      resetToDefaults,
      importJson,
      exportJson,
      exitEditMode,
    }),
    [editMode, draft, saved, dirty, savedAt, update, save, discard, resetToDefaults, importJson, exportJson, exitEditMode],
  )

  return <AboutMeContext.Provider value={value}>{children}</AboutMeContext.Provider>
}

export function useAboutMe() {
  const ctx = useContext(AboutMeContext)
  if (!ctx) throw new Error('useAboutMe 는 AboutMeProvider 안에서만 쓸 수 있어요.')
  return ctx
}
