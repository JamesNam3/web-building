import { tr } from '../../i18n'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { useNavigate } from 'react-router-dom'
import type { AboutMeData } from '../../data/types'
import { categoryOf, getHomeSkills, projectsOf } from '../../lib/skills'
import { tokens } from '../../theme'
import Reveal from '../common/Reveal'
import SkillCard from './SkillCard'

/** 홈 대표 스킬 — About Me 와 같은 데이터. 누르면 About Me 의 해당 스킬 상세로 이동 */
export default function HomeSkills({ data, onOpenProject }: { data: AboutMeData; onOpenProject: (id: string) => void }) {
  const navigate = useNavigate()
  const skills = getHomeSkills(undefined, data)
  const projects = projectsOf(data)
  if (!skills.length) return <Typography sx={{ color: tokens.muted }}>{tr('홈에 표시할 스킬이 없어요.', 'No skills to show on Home.')}</Typography>
  return (
    <>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0,1fr))', lg: 'repeat(3, minmax(0,1fr))' }, gap: 2 }}>
        {skills.map((s, i) => (
          <Reveal key={s.id} delay={Math.min(i * 0.03, 0.18)}>
            <SkillCard
              skill={s}
              category={categoryOf(s, data.skillCategories)}
              projects={projects.filter((p) => s.relatedProjects.includes(p.id))}
              display={data.skillSettings.levelDisplay}
              onOpen={() => navigate(`/about?section=skills&skill=${encodeURIComponent(s.id)}`)}
              onOpenProject={onOpenProject}
            />
          </Reveal>
        ))}
      </Box>
      <Typography sx={{ fontSize: 12.5, color: tokens.muted, mt: 2 }}>{tr('숙련도는 공인 평가가 아닌 자기평가 지표입니다.', 'Proficiency is self-assessed, not a certified evaluation.')}</Typography>
    </>
  )
}
