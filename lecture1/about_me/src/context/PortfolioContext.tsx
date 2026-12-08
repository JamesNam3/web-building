import { useCallback, useMemo } from 'react'
import type { AboutMeData, BasicInfo, HomeSettings, ProjectItem, Section, Skill } from '../data/types'
import { getCompetencies, getFeaturedProjects, getHomeData, getHomeMetrics, getHomeSections } from '../lib/portfolio'
import { getFeaturedSkills, getHomeSkills, getResearchInterests, projectsOf, removeSkill } from '../lib/skills'
import { AboutMeProvider, useAboutMe } from './AboutMeContext'

/**
 * 포트폴리오 통합 데이터 훅.
 * 상태와 Supabase 동기화는 이미 있는 AboutMeProvider 하나가 맡고(중복 Context 를 만들지 않는다),
 * 여기서는 Home·About Me 가 쓰기 쉬운 선택자(selector)와 관리자 수정 함수를 제공한다.
 * - 방문자: 저장된 데이터(saved)만 본다.
 * - 관리자 편집 모드: 저장 전 draft 를 미리 본다 (저장 전에는 다른 방문자에게 보이지 않음).
 */
export const PortfolioProvider = AboutMeProvider

export function usePortfolio() {
  const ctx = useAboutMe()
  return { ...ctx, portfolioData: ctx.data }
}

export function useBasicInfo(): BasicInfo {
  return useAboutMe().data.basicInfo
}

/** Home 화면 데이터 — 데이터가 바뀔 때만 다시 계산 */
export function useHomeData() {
  const { data } = useAboutMe()
  return useMemo(() => getHomeData(data), [data])
}

export function useSkills() {
  const { data } = useAboutMe()
  return useMemo(
    () => ({
      skills: data.skills,
      categories: data.skillCategories,
      competencies: getCompetencies(data),
      getHomeSkills: (limit?: number) => getHomeSkills(limit, data),
      getFeaturedSkills: () => getFeaturedSkills(data),
      getResearchInterests: () => getResearchInterests(data),
    }),
    [data],
  )
}

export function useProjects() {
  const { data, editMode } = useAboutMe()
  return useMemo(
    () => ({
      projects: projectsOf(data, editMode),
      getFeaturedProjects: (limit?: number) => getFeaturedProjects(data, limit),
    }),
    [data, editMode],
  )
}

const mapProjects = (d: AboutMeData, fn: (p: ProjectItem) => ProjectItem): AboutMeData => ({
  ...d,
  sections: d.sections.map((s) => (s.kind === 'projects' ? { ...s, items: s.items.map(fn) } : s)),
})

/** 관리자 수정 함수 — 모두 draft 만 바꾸고, savePortfolioData() 를 해야 Supabase 와 방문자 화면에 반영된다 */
export function usePortfolioAdmin() {
  const { update, save, reloadRemote, discard, editMode, isAdmin, backend, dirty } = useAboutMe()

  const updateBasicInfo = useCallback((patch: Partial<BasicInfo>) => update((d) => ({ ...d, basicInfo: { ...d.basicInfo, ...patch } })), [update])
  const updateSection = useCallback(
    (id: string, patch: Partial<Section>) => update((d) => ({ ...d, sections: d.sections.map((s) => (s.id === id ? ({ ...s, ...patch } as Section) : s)) })),
    [update],
  )
  const updateSkill = useCallback(
    (id: string, patch: Partial<Skill>) =>
      update((d) => ({ ...d, skills: d.skills.map((s) => (s.id === id ? { ...s, ...patch, updatedAt: new Date().toISOString() } : s)) })),
    [update],
  )
  const updateProject = useCallback((id: string, patch: Partial<ProjectItem>) => update((d) => mapProjects(d, (p) => (p.id === id ? { ...p, ...patch } : p))), [update])
  const updateHomeSettings = useCallback((patch: Partial<HomeSettings>) => update((d) => ({ ...d, homeSettings: { ...d.homeSettings, ...patch } })), [update])
  const addSkill = useCallback((skill: Skill) => update((d) => ({ ...d, skills: [...d.skills, skill] })), [update])
  const deleteSkill = useCallback((id: string) => update((d) => removeSkill(d, id)), [update])
  const addSection = useCallback((section: Section) => update((d) => ({ ...d, sections: [...d.sections, section] })), [update])
  const deleteSection = useCallback((id: string) => update((d) => ({ ...d, sections: d.sections.filter((s) => s.id !== id) })), [update])
  /** Home 순서 저장: 넘긴 id 순서대로 displayOrder 1, 2, 3 … */
  const reorderHomeSections = useCallback(
    (ids: string[]) => update((d) => ({ ...d, sections: d.sections.map((s) => (ids.includes(s.id) ? { ...s, displayOrder: ids.indexOf(s.id) + 1 } : s)) })),
    [update],
  )
  const reorderHomeProjects = useCallback((ids: string[]) => update((d) => mapProjects(d, (p) => (ids.includes(p.id) ? { ...p, displayOrder: ids.indexOf(p.id) + 1 } : p))), [update])

  return {
    canEdit: editMode,
    isAdmin,
    backend,
    dirty,
    updateBasicInfo,
    updateSection,
    updateSkill,
    updateProject,
    updateHomeSettings,
    addSkill,
    deleteSkill,
    addSection,
    deleteSection,
    reorderHomeSections,
    reorderHomeProjects,
    discard,
    savePortfolioData: save,
    refreshPortfolioData: reloadRemote,
  }
}

/** 훅 밖(테스트·스크립트)에서 쓰는 순수 함수 */
export { getHomeData, getHomeMetrics, getHomeSections }
