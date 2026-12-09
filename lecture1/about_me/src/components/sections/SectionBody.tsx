import { tr } from '../../i18n'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { lazy, Suspense } from 'react'
import { useAboutMe } from '../../context/AboutMeContext'
import type { AboutMeData, ProjectItem, Section } from '../../data/types'
import Paragraphs from '../common/Paragraphs'
import ExpertiseGrid from './ExpertiseGrid'
import GrowthSteps from './GrowthSteps'
import PrinciplesList from './PrinciplesList'
import { ProjectGrid } from './Projects'
import StoryTimeline from './StoryTimeline'

// 스킬 탐색(네트워크·매트릭스·관리 화면 포함)은 탭을 열 때만 불러온다
const SkillsSection = lazy(() => import('../skills/SkillsSection'))

/** 모든 프로젝트. includeHidden 이 false 면 비공개(isPublished: false) 프로젝트는 빠진다 */
export function allProjects(data: AboutMeData, includeHidden = true): ProjectItem[] {
  return data.sections.flatMap((s) => (s.kind === 'projects' ? s.items : [])).filter((p) => includeHidden || p.isPublished !== false)
}

/** 섹션 종류별 본문 렌더러 — About Me 탭/아코디언 안에서 쓴다 */
export default function SectionBody({ section, data, onOpenProject, highlight }: { section: Section; data: AboutMeData; onOpenProject: (id: string) => void; highlight?: string | null }) {
  const { editMode } = useAboutMe()
  return (
    <Box>
      <Paragraphs text={section.content} lead={section.kind === 'story' || section.kind === 'text' || section.kind === 'growth' || section.kind === 'skills'} />
      {section.kind === 'story' && <StoryTimeline items={section.items} />}
      {section.kind === 'expertise' && <ExpertiseGrid items={section.items} projects={allProjects(data)} domains={data.domains} onOpenProject={onOpenProject} />}
      {section.kind === 'principles' && <PrinciplesList items={section.items} highlight={highlight} />}
      {section.kind === 'projects' && <ProjectGrid items={editMode ? section.items : section.items.filter((p) => p.isPublished !== false)} onOpen={onOpenProject} />}
      {section.kind === 'growth' && <GrowthSteps items={section.items} />}
      {section.kind === 'skills' && (
        <Suspense fallback={<Typography sx={{ color: 'text.secondary', py: 6 }}>{tr('스킬 정보를 불러오는 중…', 'Loading skills…')}</Typography>}>
          <SkillsSection data={data} onOpenProject={onOpenProject} />
        </Suspense>
      )}
    </Box>
  )
}
