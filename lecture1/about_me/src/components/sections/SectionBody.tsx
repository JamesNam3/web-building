import Box from '@mui/material/Box'
import type { AboutMeData, ProjectItem, Section } from '../../data/types'
import Paragraphs from '../common/Paragraphs'
import ExpertiseGrid from './ExpertiseGrid'
import GrowthSteps from './GrowthSteps'
import PrinciplesList from './PrinciplesList'
import { ProjectGrid } from './Projects'
import StoryTimeline from './StoryTimeline'

export function allProjects(data: AboutMeData): ProjectItem[] {
  return data.sections.flatMap((s) => (s.kind === 'projects' ? s.items : []))
}

/** 섹션 종류별 본문 렌더러 — About Me 탭/아코디언 안에서 쓴다 */
export default function SectionBody({ section, data, onOpenProject }: { section: Section; data: AboutMeData; onOpenProject: (id: string) => void }) {
  return (
    <Box>
      <Paragraphs text={section.content} lead={section.kind === 'story' || section.kind === 'text' || section.kind === 'growth'} />
      {section.kind === 'story' && <StoryTimeline items={section.items} />}
      {section.kind === 'expertise' && <ExpertiseGrid items={section.items} projects={allProjects(data)} domains={data.domains} onOpenProject={onOpenProject} />}
      {section.kind === 'principles' && <PrinciplesList items={section.items} />}
      {section.kind === 'projects' && <ProjectGrid items={section.items} onOpen={onOpenProject} />}
      {section.kind === 'growth' && <GrowthSteps items={section.items} />}
    </Box>
  )
}
