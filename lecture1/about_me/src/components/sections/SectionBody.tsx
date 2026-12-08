import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { lazy, Suspense } from 'react'
import type { AboutMeData, ProjectItem, Section } from '../../data/types'
import Paragraphs from '../common/Paragraphs'
import ExpertiseGrid from './ExpertiseGrid'
import GrowthSteps from './GrowthSteps'
import PrinciplesList from './PrinciplesList'
import { ProjectGrid } from './Projects'
import StoryTimeline from './StoryTimeline'

// 스킬 탐색(네트워크·매트릭스·관리 화면 포함)은 탭을 열 때만 불러온다
const SkillsSection = lazy(() => import('../skills/SkillsSection'))

export function allProjects(data: AboutMeData): ProjectItem[] {
  return data.sections.flatMap((s) => (s.kind === 'projects' ? s.items : []))
}

/** 섹션 종류별 본문 렌더러 — About Me 탭/아코디언 안에서 쓴다 */
export default function SectionBody({ section, data, onOpenProject }: { section: Section; data: AboutMeData; onOpenProject: (id: string) => void }) {
  return (
    <Box>
      <Paragraphs text={section.content} lead={section.kind === 'story' || section.kind === 'text' || section.kind === 'growth' || section.kind === 'skills'} />
      {section.kind === 'story' && <StoryTimeline items={section.items} />}
      {section.kind === 'expertise' && <ExpertiseGrid items={section.items} projects={allProjects(data)} domains={data.domains} onOpenProject={onOpenProject} />}
      {section.kind === 'principles' && <PrinciplesList items={section.items} />}
      {section.kind === 'projects' && <ProjectGrid items={section.items} onOpen={onOpenProject} />}
      {section.kind === 'growth' && <GrowthSteps items={section.items} />}
      {section.kind === 'skills' && (
        <Suspense fallback={<Typography sx={{ color: 'text.secondary', py: 6 }}>스킬 정보를 불러오는 중…</Typography>}>
          <SkillsSection data={data} onOpenProject={onOpenProject} />
        </Suspense>
      )}
    </Box>
  )
}
