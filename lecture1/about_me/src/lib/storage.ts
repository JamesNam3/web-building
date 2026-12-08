import { aboutMeData, DATA_VERSION } from '../data/aboutMeData'
import type { AboutMeData } from '../data/types'

/**
 * 영구 저장소: 브라우저 localStorage.
 * 이 프로젝트에는 로그인/관리자 백엔드가 없어서, 저장한 내용은 "이 브라우저"에만 남는다.
 * 다른 기기·방문자에게 반영하려면 JSON 내보내기 후 src/data/aboutMeData.ts 에 반영해 배포한다.
 */
const KEY = 'about-me/data'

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

/** 버전이 다르거나 일부 필드가 빠진 데이터는 기본값으로 채운다. */
function normalize(data: AboutMeData): AboutMeData {
  return {
    ...aboutMeData,
    ...data,
    version: DATA_VERSION,
    basicInfo: { ...aboutMeData.basicInfo, ...data.basicInfo },
    domains: Array.isArray(data.domains) && data.domains.length ? data.domains : aboutMeData.domains,
    domainLinks: Array.isArray(data.domainLinks) ? data.domainLinks : aboutMeData.domainLinks,
  }
}

export function parseAboutMeJson(text: string): AboutMeData {
  const parsed: unknown = JSON.parse(text)
  const candidate = parsed && typeof parsed === 'object' && 'data' in parsed ? (parsed as StoredPayload).data : parsed
  if (!isAboutMeData(candidate)) throw new Error('About Me 데이터 형식이 아니에요.')
  return normalize(candidate)
}

export function loadStored(): StoredPayload | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as StoredPayload
    if (!isAboutMeData(parsed?.data)) return null
    return { savedAt: parsed.savedAt, data: normalize(parsed.data) }
  } catch {
    return null
  }
}

export function saveStored(data: AboutMeData): StoredPayload {
  const payload: StoredPayload = { savedAt: new Date().toISOString(), data }
  try {
    localStorage.setItem(KEY, JSON.stringify(payload))
  } catch (e) {
    if (e instanceof DOMException && (e.name === 'QuotaExceededError' || e.code === 22)) {
      throw new Error('브라우저 저장 공간이 부족해요. 프로젝트 이미지 수를 줄이거나 이미지 URL을 사용해 주세요.')
    }
    throw new Error('브라우저 저장소에 저장하지 못했어요.')
  }
  return payload
}

