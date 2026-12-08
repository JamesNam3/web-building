import type { AboutMeData, BasicInfo, Competency, HomeSettings, Metric, ProjectItem, Section, Skill } from '../data/types'
import { getFeaturedSkills, getHomeSkills, getResearchInterests, projectsOf } from './skills'

/**
 * Home 데이터 생성 — About Me 의 데이터(AboutMeData) 하나에서 Home 에 필요한 것만 골라 만든다.
 * 같은 정보를 Home 에 따로 저장하지 않으므로 About Me 를 고치면 Home 이 자동으로 바뀐다.
 * 모든 함수는 원본을 바꾸지 않는다 (필터·정렬은 복사본으로).
 */

/** HTML 태그와 Markdown 문법을 걷어 내고 공백을 정리한다 */
export function toPlainText(text: string): string {
  return text
    .replace(/<[^>]*>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ') // 이미지
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // 링크 → 글자만
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+[.)])\s+/gm, '') // 제목·인용·목록 기호
    .replace(/(\*\*|__|\*|_|~~|`{1,3})/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** 문장 단위로 나눈다 (마침표·물음표·느낌표 뒤 공백 기준) */
export function splitSentences(text: string): string[] {
  return toPlainText(text)
    .split(/(?<=[.!?。])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

/**
 * 본문에서 Home 용 요약을 만든다. 글자 수로 문장 중간을 자르지 않고, 문장을 하나씩 더해
 * maxChars 를 넘기 직전까지 담는다 (최소 1문장). 첫 문장이 아주 길 때만 단어 경계에서 줄인다.
 */
export function createContentSummary(text: string, maxChars = 150): string {
  const sentences = splitSentences(text)
  if (!sentences.length) return ''
  let out = ''
  for (const s of sentences) {
    const next = out ? `${out} ${s}` : s
    if (out && next.length > maxChars) break
    out = next
  }
  if (out.length > maxChars * 1.6) {
    const cut = out.slice(0, maxChars)
    out = `${cut.slice(0, Math.max(cut.lastIndexOf(' '), maxChars * 0.6)).trim()}…`
  }
  return out
}

export const sectionSummary = (s: Pick<Section, 'summary' | 'content'>, maxChars?: number) => s.summary?.trim() || createContentSummary(s.content, maxChars)

const orderOf = (s: Section, i: number) => s.displayOrder ?? 100 + i

/** Home 표시 섹션 — showInHome 인 것만, Home 순서(displayOrder)대로 */
export function getHomeSections(data: Pick<AboutMeData, 'sections'>): Section[] {
  return data.sections
    .map((s, i) => ({ s, o: orderOf(s, i) }))
    .filter(({ s }) => s.showInHome)
    .sort((a, b) => a.o - b.o)
    .map(({ s }) => s)
}

/** Home 순서대로 모든 섹션 (관리자 Home 구성 화면용) */
export function sectionsInHomeOrder(sections: Section[]): Section[] {
  return sections
    .map((s, i) => ({ s, o: orderOf(s, i) }))
    .sort((a, b) => a.o - b.o)
    .map(({ s }) => s)
}

const projectOrder = (a: ProjectItem, b: ProjectItem) =>
  Number(!!b.featured) - Number(!!a.featured) || (a.displayOrder ?? 99) - (b.displayOrder ?? 99)

/** Home 대표 프로젝트 — 공개 + Home 표시인 것만, 대표 먼저 → 지정 순서 */
export function getFeaturedProjects(data: Pick<AboutMeData, 'sections' | 'homeSettings'>, limit?: number): ProjectItem[] {
  return projectsOf(data)
    .filter((p) => p.showInHome !== false)
    .sort(projectOrder)
    .slice(0, limit ?? data.homeSettings.maxProjects)
}

export function getHomeMetrics(info: Pick<BasicInfo, 'metrics'>): Metric[] {
  return info.metrics.filter((m) => m.showInHome !== false)
}

export interface CompetencyView extends Competency {
  /** 이 그룹에 속한 실제 스킬 (연구 관심 분야 제외) */
  skills: Skill[]
}

/** 역량 그룹 → 실제 스킬 연결. skillIds 를 먼저, 다음으로 카테고리 스킬. 점수는 만들지 않는다 */
export function getCompetencies(data: Pick<AboutMeData, 'competencies' | 'skills'>): CompetencyView[] {
  const byId = new Map(data.skills.map((s) => [s.id, s]))
  return data.competencies.map((c) => {
    const picked = c.skillIds.map((id) => byId.get(id)).filter((s): s is Skill => !!s && s.status !== 'interest')
    const rest = data.skills.filter((s) => c.categoryIds.includes(s.category) && s.status !== 'interest' && !picked.includes(s))
    return { ...c, skills: [...picked, ...[...rest].sort((a, b) => a.displayOrder - b.displayOrder)] }
  })
}

export interface HomeSectionView {
  id: string
  kind: Section['kind']
  title: string
  heading: string
  summary: string
  displayOrder: number
}

export interface HomeData {
  basicInfo: BasicInfo
  metrics: Metric[]
  sections: HomeSectionView[]
  skills: Skill[]
  featuredSkills: Skill[]
  competencies: CompetencyView[]
  projects: ProjectItem[]
  researchInterests: Skill[]
  settings: HomeSettings & {
    showCareerStory: boolean
    showSkills: boolean
    showProjects: boolean
    showPrinciples: boolean
    showGrowthGoals: boolean
  }
}

/**
 * Home 에 필요한 것만 만든다. Home 숨김 섹션, 비공개 프로젝트, Home 숨김 지표는 들어가지 않는다.
 * (섹션별 표시 여부는 각 섹션의 showInHome 하나로 관리하고, settings 의 show* 는 거기서 계산한 값)
 */
export function getHomeData(data: AboutMeData): HomeData {
  const sections = getHomeSections(data)
  const shown = (kind: Section['kind']) => sections.some((s) => s.kind === kind)
  return {
    basicInfo: data.basicInfo,
    metrics: data.homeSettings.showMetrics ? getHomeMetrics(data.basicInfo) : [],
    sections: sections.map((s, i) => ({ id: s.id, kind: s.kind, title: s.title, heading: s.heading, summary: sectionSummary(s), displayOrder: s.displayOrder ?? i + 1 })),
    skills: getHomeSkills(undefined, data),
    featuredSkills: getFeaturedSkills(data),
    competencies: getCompetencies(data),
    projects: getFeaturedProjects(data),
    researchInterests: data.homeSettings.showResearch ? getResearchInterests(data) : [],
    settings: {
      ...data.homeSettings,
      showCareerStory: shown('story'),
      showSkills: shown('skills'),
      showProjects: shown('projects'),
      showPrinciples: shown('principles'),
      showGrowthGoals: shown('growth'),
    },
  }
}

/** 저장 전 입력값 검증. 문제가 있으면 사람이 읽을 수 있는 메시지 목록 */
export function validatePortfolio(data: AboutMeData): string[] {
  const errors: string[] = []
  const info = data.basicInfo
  if (!info.name.trim()) errors.push('이름이 비어 있어요.')
  if (info.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.email.trim())) errors.push('이메일 형식이 올바르지 않아요.')
  if (info.linkedin.trim() && !/^https?:\/\/\S+$/i.test(info.linkedin.trim())) errors.push('LinkedIn 주소는 http(s):// 로 시작해야 해요.')
  if (info.metrics.some((m) => !m.label.trim() || !m.value.trim())) errors.push('이름이나 값이 빈 성과 지표가 있어요.')
  if (data.sections.some((s) => !s.title.trim())) errors.push('제목이 빈 섹션이 있어요.')
  const h = data.homeSettings
  if (!(h.maxSkills >= 1 && h.maxSkills <= 24)) errors.push('Home 대표 스킬 수는 1~24개로 정해 주세요.')
  if (!(h.maxProjects >= 1 && h.maxProjects <= 12)) errors.push('Home 프로젝트 수는 1~12개로 정해 주세요.')
  const ids = new Set<string>()
  for (const s of data.skills) {
    if (ids.has(s.id)) errors.push(`스킬 id 가 겹쳐요: ${s.id}`)
    ids.add(s.id)
    if (s.level !== null && !(s.level >= 0 && s.level <= 100)) errors.push(`${s.name} 숙련도는 0~100 사이여야 해요.`)
  }
  return errors
}
