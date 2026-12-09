import { aboutMeData } from '../data/aboutMeData'
import { currentLang, tr } from '../i18n'
import type { AboutMeData, ProjectItem, Skill, SkillCategory, SkillLinkStatus } from '../data/types'

/**
 * 스킬 헬퍼 — About Me 와 Home 이 같은 데이터(AboutMeData)를 쓴다.
 * 마지막 인자 source 를 생략하면 기본 데이터, 화면에서는 useAboutMe().data 를 넘긴다.
 */
type Source = Pick<AboutMeData, 'skills' | 'skillCategories' | 'skillSettings' | 'sections'> & Partial<Pick<AboutMeData, 'homeSettings'>>
const DEFAULT: Source = aboutMeData

export type LevelTier = 'Expert' | 'Advanced' | 'Proficient' | 'Intermediate' | 'Developing' | 'Learning' | 'Not Evaluated'

export function levelTier(level: number | null): LevelTier {
  if (level === null || Number.isNaN(level)) return 'Not Evaluated'
  if (level >= 90) return 'Expert'
  if (level >= 80) return 'Advanced'
  if (level >= 70) return 'Proficient'
  if (level >= 60) return 'Intermediate'
  if (level >= 40) return 'Developing'
  return 'Learning'
}

export const TIER_KO: Record<LevelTier, string> = {
  Expert: '전문가',
  Advanced: '고급',
  Proficient: '숙련',
  Intermediate: '중급',
  Developing: '발전 중',
  Learning: '학습 중',
  'Not Evaluated': '미평가',
}

export const levelFilters = (): { label: string; min: number | null }[] => [
  { label: tr('전체 숙련도', 'All levels'), min: null },
  { label: 'Expert (90+)', min: 90 },
  { label: tr('Advanced 이상 (80+)', 'Advanced and above (80+)'), min: 80 },
  { label: tr('Proficient 이상 (70+)', 'Proficient and above (70+)'), min: 70 },
  { label: tr('Intermediate 이상 (60+)', 'Intermediate and above (60+)'), min: 60 },
]

export const STATUS_LABEL: Record<Skill['status'], string> = {
  professional: '실무 적용',
  research: '연구',
  learning: '학습 중',
  interest: 'Research Interest',
}

export const ASSESSMENT_LABEL: Record<Skill['assessmentType'], string> = {
  'self-assessed': '자기평가',
  verified: '검증됨',
  'not-evaluated': '미평가',
}

export const LINK_STATUS_LABEL: Record<SkillLinkStatus, string> = {
  applied: '적용·운영',
  building: '구현 중',
  research: '연구 중',
  review: '검토 중',
}

/* 방문자 화면용 — 현재 언어로 */
const STATUS_LABEL_EN: Record<Skill['status'], string> = { professional: 'Professional', research: 'Research', learning: 'Learning', interest: 'Research Interest' }
const ASSESSMENT_LABEL_EN: Record<Skill['assessmentType'], string> = { 'self-assessed': 'Self-assessed', verified: 'Verified', 'not-evaluated': 'Not evaluated' }
const LINK_STATUS_LABEL_EN: Record<SkillLinkStatus, string> = { applied: 'Applied', building: 'Building', research: 'Research', review: 'Reviewing' }
export const statusLabel = (s: Skill['status']) => (currentLang() === 'en' ? STATUS_LABEL_EN : STATUS_LABEL)[s]
export const assessmentLabel = (a: Skill['assessmentType']) => (currentLang() === 'en' ? ASSESSMENT_LABEL_EN : ASSESSMENT_LABEL)[a]
export const linkStatusLabel = (s: SkillLinkStatus) => (currentLang() === 'en' ? LINK_STATUS_LABEL_EN : LINK_STATUS_LABEL)[s]

/** 연구 관심 분야는 숙련도 스킬 목록에서 따로 다룬다 */
const isCore = (s: Skill) => s.status !== 'interest'
const byOrder = (a: Skill, b: Skill) => a.displayOrder - b.displayOrder

/** 프로젝트 목록. 기본은 공개(isPublished !== false)된 것만 — 관리자 화면에서만 includeHidden */
export function projectsOf(source: Pick<AboutMeData, 'sections'> = DEFAULT, includeHidden = false): ProjectItem[] {
  return source.sections.flatMap((s) => (s.kind === 'projects' ? s.items : [])).filter((p) => includeHidden || p.isPublished !== false)
}

/** 카테고리별로 돌아가며 하나씩 골라 영역이 한쪽으로 쏠리지 않게 한다 (각 카테고리 안에서는 대표 → 지정 순서) */
function balancedPick(list: Skill[], n: number): Skill[] {
  const groups = new Map<string, Skill[]>()
  for (const s of sortSkills(list, 'featured')) groups.set(s.category, [...(groups.get(s.category) ?? []), s])
  const queues = [...groups.values()]
  const out: Skill[] = []
  while (out.length < n && queues.some((q) => q.length)) for (const q of queues) if (q.length && out.length < n) out.push(q.shift()!)
  return out
}

/**
 * 홈 화면 표시 스킬: showInHome 이고 연구 관심 분야가 아닌 것만.
 * 정렬은 homeSettings.skillSortBy — featured(대표 먼저) · custom(지정 순서) · level(숙련도순, 미평가는 맨 뒤) · balanced(카테고리 균형).
 * 원본 배열은 바꾸지 않는다 (sortSkills 가 복사 후 정렬).
 */
export function getHomeSkills(limit?: number, source: Source = DEFAULT, sortBy?: string): Skill[] {
  const n = Math.max(0, limit ?? source.homeSettings?.maxSkills ?? source.skillSettings.homeLimit ?? 8)
  const sort = sortBy ?? source.homeSettings?.skillSortBy ?? 'featured'
  const pool = source.skills.filter((s) => s.showInHome && isCore(s))
  return sort === 'balanced' ? balancedPick(pool, n) : sortSkills(pool, sort).slice(0, n)
}

export function getFeaturedSkills(source: Source = DEFAULT): Skill[] {
  return source.skills.filter((s) => s.featured && isCore(s)).sort(byOrder)
}

/** category 는 카테고리 id 또는 이름(영문·국문) */
export function getSkillsByCategory(category: string, source: Source = DEFAULT): Skill[] {
  const cat = source.skillCategories.find((c) => c.id === category || c.name === category || c.ko === category)
  return cat ? source.skills.filter((s) => s.category === cat.id).sort(byOrder) : []
}

export function getSkillsByProject(projectId: string, source: Source = DEFAULT): Skill[] {
  return source.skills.filter((s) => s.relatedProjects.includes(projectId) && isCore(s)).sort(byOrder)
}

/** minLevel 이상. 미평가(null) 스킬은 포함하지 않는다 */
export function getSkillsByLevel(minLevel: number, source: Source = DEFAULT): Skill[] {
  return source.skills.filter((s) => isCore(s) && s.level !== null && s.level >= minLevel).sort(byOrder)
}

export function getResearchInterests(source: Source = DEFAULT): Skill[] {
  return source.skills.filter((s) => s.status === 'interest').sort(byOrder)
}

export type SkillSort = 'custom' | 'level' | 'name' | 'featured'

/**
 * custom: 관리자 지정 순서 / level: 숙련도 높은 순(미평가는 뒤) /
 * name: 이름순 / featured: 대표 스킬 먼저 + 사용자 지정 순서
 */
export function getSortedSkills(sortBy: SkillSort | string = 'custom', source: Source = DEFAULT): Skill[] {
  return sortSkills(source.skills.filter(isCore), sortBy)
}

export function sortSkills(list: Skill[], sortBy: SkillSort | string): Skill[] {
  const arr = [...list]
  switch (sortBy) {
    case 'level':
      return arr.sort((a, b) => (b.level ?? -1) - (a.level ?? -1) || byOrder(a, b))
    case 'name':
      return arr.sort((a, b) => a.name.localeCompare(b.name))
    case 'featured':
      return arr.sort((a, b) => Number(b.featured) - Number(a.featured) || byOrder(a, b))
    default:
      return arr.sort(byOrder)
  }
}

export function categoryOf(skill: Skill, categories: SkillCategory[]): SkillCategory {
  return categories.find((c) => c.id === skill.category) ?? { id: skill.category, name: skill.category, ko: skill.category, description: '', color: '#8A94A3' }
}

/** 스킬이 프로젝트에 쓰인 상태. 직접 지정값이 없으면 프로젝트 진행 상태에서 계산 */
export function linkStatus(skill: Skill, project: ProjectItem): SkillLinkStatus {
  const manual = skill.projectStatus?.[project.id]
  if (manual) return manual
  switch (project.status) {
    case '운영 중':
    case '완료':
      return 'applied'
    case '개발 중':
      return 'building'
    default:
      return 'research'
  }
}

/** 스킬을 지울 때 다른 스킬의 연결(relatedSkills)과 네트워크 노드에서도 함께 정리 */
export function removeSkill(data: AboutMeData, id: string): AboutMeData {
  return {
    ...data,
    skills: data.skills
      .filter((s) => s.id !== id)
      .map((s) => (s.relatedSkills?.includes(id) ? { ...s, relatedSkills: s.relatedSkills.filter((x) => x !== id) } : s)),
    skillSettings: {
      ...data.skillSettings,
      network: {
        ...data.skillSettings.network,
        nodes: data.skillSettings.network.nodes.map((n) => ({ ...n, skillIds: n.skillIds.filter((x) => x !== id) })),
      },
    },
  }
}

/** 프로젝트가 지워졌을 때 남는 연결은 화면에서 무시하고, 저장 전 정리한다 */
export function pruneProjectLinks(data: AboutMeData): AboutMeData {
  const ids = new Set(projectsOf(data).map((p) => p.id))
  let changed = false
  const skills = data.skills.map((s) => {
    const kept = s.relatedProjects.filter((p) => ids.has(p))
    if (kept.length === s.relatedProjects.length) return s
    changed = true
    return { ...s, relatedProjects: kept }
  })
  return changed ? { ...data, skills } : data
}

export function slugify(name: string) {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9가-힣]+/g, '-')
      .replace(/^-+|-+$/g, '') || `skill-${Date.now().toString(36)}`
  )
}
