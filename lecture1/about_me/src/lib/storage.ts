import { aboutMeData, DATA_VERSION, skillsSection } from '../data/aboutMeData'
import { LEGACY_DEFAULTS, V3_TAGLINE } from '../data/homeData'
import { aboutMeDataEn } from '../data/aboutMeData.en'
import type { AboutMeData, BasicInfo, Section } from '../data/types'
import type { Lang } from '../i18n'

export const defaultsOf = (lang: Lang): AboutMeData => (lang === 'en' ? aboutMeDataEn : aboutMeData)

/**
 * 영구 저장소: 브라우저 localStorage.
 * 이 프로젝트에는 로그인/관리자 백엔드가 없어서, 저장한 내용은 "이 브라우저"에만 남는다.
 * 다른 기기·방문자에게 반영하려면 JSON 내보내기 후 src/data/aboutMeData.ts 에 반영해 배포한다.
 */
const keyOf = (lang: Lang) => (lang === 'en' ? 'about-me/data-en' : 'about-me/data')

export interface StoredPayload {
  savedAt: string
  data: AboutMeData
}

function isAboutMeData(value: unknown): value is AboutMeData {
  if (!value || typeof value !== 'object') return false
  const v = value as Partial<AboutMeData>
  return (
    typeof v.version === 'number' &&
    !!v.basicInfo &&
    typeof v.basicInfo === 'object' &&
    Array.isArray(v.sections) &&
    v.sections.every((s) => s && typeof s === 'object' && typeof s.id === 'string' && typeof s.kind === 'string')
  )
}

const sameList = (a: unknown, b: string[]) => Array.isArray(a) && a.length === b.length && a.every((x, i) => x === b[i])

/**
 * v2 → v3: Home 연동 필드를 채운다.
 * 사용자가 직접 고친 문구는 건드리지 않고, 예전 기본 문구 그대로일 때만 새 문구로 바꾼다.
 */
function migrateV3(basicInfo: BasicInfo, sections: Section[]): { basicInfo: BasicInfo; sections: Section[] } {
  const d = aboutMeData
  const info = { ...basicInfo }
  if (info.tagline === LEGACY_DEFAULTS.tagline) info.tagline = d.basicInfo.tagline
  if (info.experience === LEGACY_DEFAULTS.experience) info.experience = d.basicInfo.experience
  if (!info.email?.trim()) info.email = d.basicInfo.email
  if (sameList(info.researchAreas, LEGACY_DEFAULTS.researchAreas)) info.researchAreas = d.basicInfo.researchAreas

  const next = sections.map((s) => {
    const def = d.sections.find((x) => x.id === s.id && x.kind === s.kind)
    if (!def) return s
    const out = { ...s } as Section
    if (out.summary === undefined) out.summary = def.summary ?? ''
    if (out.displayOrder === undefined) out.displayOrder = def.displayOrder
    // Home 의 '핵심 전문 역량'은 v3 부터 스킬 섹션(8개 역량 그룹)이 맡는다 → 겹치지 않도록 기존 역량 섹션은 Home 에서 숨김
    if (out.kind === 'expertise') out.showInHome = false
    if (out.kind === 'story' && out.title === LEGACY_DEFAULTS.storyTitle) out.title = def.title
    if (out.kind === 'story' && def.kind === 'story')
      out.items = out.items.map((it) => (it.projectIds ? it : { ...it, projectIds: def.items.find((x) => x.id === it.id)?.projectIds ?? [] }))
    if (out.kind === 'projects' && def.kind === 'projects')
      out.items = out.items.map((p, i) => {
        const dp = def.items.find((x) => x.id === p.id)
        return { isPublished: true, showInHome: true, featured: dp?.featured ?? false, displayOrder: dp?.displayOrder ?? i + 1, ...p }
      })
    return out
  })
  return { basicInfo: info, sections: next }
}

/** 버전이 다르거나 일부 필드가 빠진 데이터는 기본값으로 채운다. 저장된 내용은 지우지 않는다. */
export function normalize(data: AboutMeData, lang: Lang = 'ko'): AboutMeData {
  const aboutMeData = defaultsOf(lang)
  const version = data.version ?? 1
  let sections = data.sections
  // 버전 1 데이터에는 스킬 섹션이 없다 → '핵심 전문 역량' 다음에 넣는다
  if (version < 2 && !sections.some((s) => s.kind === 'skills')) {
    const at = sections.findIndex((s) => s.id === 'expertise')
    sections = [...sections.slice(0, at + 1), skillsSection, ...sections.slice(at + 1)]
  }
  let basicInfo: BasicInfo = { ...aboutMeData.basicInfo, ...data.basicInfo }
  // 예전 형식 이전(v2→v3, v4 헤드라인)은 한국어 문서에만 해당한다. 영문 문서는 v4 부터 시작한다
  if (lang === 'ko' && version < 3) ({ basicInfo, sections } = migrateV3(basicInfo, sections))
  // v4: 첫 화면 헤드라인 교체 — 예전 기본 문구 그대로일 때만
  if (lang === 'ko' && version < 4 && basicInfo.tagline === V3_TAGLINE) basicInfo = { ...basicInfo, tagline: aboutMeData.basicInfo.tagline }
  basicInfo = { ...basicInfo, metrics: (basicInfo.metrics ?? []).map((m) => ({ showInHome: true, ...m })) }

  const legacyLimit = data.skillSettings?.homeLimit
  return {
    ...aboutMeData,
    ...data,
    version: DATA_VERSION,
    sections,
    basicInfo,
    domains: Array.isArray(data.domains) && data.domains.length ? data.domains : aboutMeData.domains,
    domainLinks: Array.isArray(data.domainLinks) ? data.domainLinks : aboutMeData.domainLinks,
    skillCategories: Array.isArray(data.skillCategories) ? data.skillCategories : aboutMeData.skillCategories,
    skills: Array.isArray(data.skills) ? data.skills : aboutMeData.skills,
    skillSettings: {
      ...aboutMeData.skillSettings,
      ...data.skillSettings,
      network: data.skillSettings?.network?.nodes?.length ? data.skillSettings.network : aboutMeData.skillSettings.network,
    },
    competencies: Array.isArray(data.competencies) ? data.competencies : aboutMeData.competencies,
    homeSettings: {
      ...aboutMeData.homeSettings,
      // v2 에서 사용자가 스킬 관리 화면에서 바꾼 홈 개수(기본 9가 아닐 때)는 이어받는다
      ...(version < 3 && legacyLimit && legacyLimit !== 9 ? { maxSkills: legacyLimit } : {}),
      ...data.homeSettings,
    },
  }
}

export function parseAboutMeJson(text: string, lang: Lang): AboutMeData {
  const parsed: unknown = JSON.parse(text)
  const candidate = parsed && typeof parsed === 'object' && 'data' in parsed ? (parsed as StoredPayload).data : parsed
  if (!isAboutMeData(candidate)) throw new Error('About Me 데이터 형식이 아니에요.')
  return normalize(candidate, lang)
}

export function loadStored(lang: Lang): StoredPayload | null {
  try {
    const raw = localStorage.getItem(keyOf(lang))
    if (!raw) return null
    const parsed = JSON.parse(raw) as StoredPayload
    if (!isAboutMeData(parsed?.data)) return null
    return { savedAt: parsed.savedAt, data: normalize(parsed.data, lang) }
  } catch {
    return null
  }
}

export function saveStored(data: AboutMeData, lang: Lang): StoredPayload {
  const payload: StoredPayload = { savedAt: new Date().toISOString(), data }
  try {
    localStorage.setItem(keyOf(lang), JSON.stringify(payload))
  } catch (e) {
    if (e instanceof DOMException && (e.name === 'QuotaExceededError' || e.code === 22)) {
      throw new Error('브라우저 저장 공간이 부족해요. 프로젝트 이미지 수를 줄이거나 이미지 URL을 사용해 주세요.')
    }
    throw new Error('브라우저 저장소에 저장하지 못했어요.')
  }
  return payload
}


/** 서버(Supabase)에서 받은 JSON 을 검증·보정한다. 형식이 아니면 null */
export function coerceAboutMe(value: unknown, lang: Lang): AboutMeData | null {
  return isAboutMeData(value) ? normalize(value, lang) : null
}

/** 서버에서 받은 최신본을 이 브라우저에도 캐시 (다음 방문 때 바로 보이도록) */
export function cacheStored(data: AboutMeData, savedAt: string, lang: Lang) {
  try {
    localStorage.setItem(keyOf(lang), JSON.stringify({ savedAt, data }))
  } catch {
    // 캐시 실패는 무시 (원본은 서버에 있음)
  }
}
