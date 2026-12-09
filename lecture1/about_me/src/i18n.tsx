import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

/**
 * 한국어 / 영문 버전.
 * - 한국어: #/ , #/about , #/admin  (기존 주소 그대로)
 * - 영문  : #/en , #/en/about , #/en/admin
 * 영문은 HashRouter 의 basename('/en')으로 분리한다. 그래서 앱 안의 링크('/about' 등)는 언어와 상관없이 그대로 쓰고,
 * 언어가 바뀌면(주소의 /en 이 생기거나 없어지면) 라우터와 데이터(AboutMeProvider)를 통째로 다시 만든다.
 * 데이터도 언어별로 따로 저장한다 (Supabase 문서 id: 'main' = 한국어, 'en' = 영문).
 */
export type Lang = 'ko' | 'en'

const EN_PREFIX = '/en'

/** 현재 주소(#...)의 언어 */
export function langFromHash(hash = window.location.hash): Lang {
  const path = hash.replace(/^#/, '') || '/'
  return path === EN_PREFIX || path.startsWith(`${EN_PREFIX}/`) || path.startsWith(`${EN_PREFIX}?`) ? 'en' : 'ko'
}

export const basenameOf = (lang: Lang) => (lang === 'en' ? EN_PREFIX : undefined)

/** 같은 화면의 다른 언어 주소 (#/about?section=skills ↔ #/en/about?section=skills). 편집 관련 파라미터는 뺀다 */
export function switchLangHref(to: Lang, pathname: string, search = ''): string {
  const params = new URLSearchParams(search)
  ;['edit', 'manage', 'skill', 'item'].forEach((k) => params.delete(k))
  const qs = params.toString()
  const path = to === 'en' ? (pathname === '/' ? EN_PREFIX : `${EN_PREFIX}${pathname}`) : pathname
  return `#${path}${qs ? `?${qs}` : ''}`
}

/** 주소가 바뀔 때마다 언어를 다시 계산 (Router 바깥에서 쓴다) */
export function useHashLang(): Lang {
  const [lang, setLang] = useState(langFromHash)
  useEffect(() => {
    const on = () => setLang(langFromHash())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
  return lang
}

const LangContext = createContext<Lang>('ko')

/**
 * 화면을 그리는 동안의 현재 언어. 언어가 바뀌면 라우터 아래 전체를 새로 그리므로(main.tsx 의 key)
 * 컴포넌트 안 어디서든(훅 없이, 목록 상수를 만드는 함수 안에서도) tr() 로 문구를 고를 수 있다.
 */
let current: Lang = langFromHash()

/** 방문자 화면 문구: tr('한국어', 'English') — 렌더링 중에 호출한다 */
export function tr(ko: string, en: string): string {
  return current === 'en' ? en : ko
}

export const currentLang = (): Lang => current

/** 날짜 표기 locale */
export const dateLocale = () => (current === 'en' ? 'en-US' : 'ko-KR')

const PROJECT_STATUS_EN: Record<string, string> = { '연구 중': 'Research', '개발 중': 'In Development', '운영 중': 'Active', 완료: 'Completed' }
/** 프로젝트 상태는 한국어 값으로 저장하고, 화면에서만 번역한다 */
export const projectStatusLabel = (status: string) => (current === 'en' ? (PROJECT_STATUS_EN[status] ?? status) : status)

export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  current = lang
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>
}

export function useLang(): Lang {
  return useContext(LangContext)
}

/** 방문자 화면 문구: tr('한국어', 'English') */
export function useTr() {
  const lang = useLang()
  return useCallback((ko: string, en: string) => (lang === 'en' ? en : ko), [lang])
}
