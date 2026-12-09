import { tr } from '../../i18n'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Popover from '@mui/material/Popover'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import type { ProjectItem, Skill, SkillCategory, SkillLinkStatus } from '../../data/types'
import { categoryOf, LINK_STATUS_LABEL, linkStatus, linkStatusLabel } from '../../lib/skills'
import { tokens } from '../../theme'

/** 적용 상태 표시 — 색만으로 구분하지 않도록 채움/테두리/점선 모양도 다르게 */
export function LinkStatusDot({ status, size = 12 }: { status: SkillLinkStatus; size?: number }) {
  const style: Record<SkillLinkStatus, object> = {
    applied: { bgcolor: tokens.sage, border: `2px solid ${tokens.sage}` },
    building: { bgcolor: tokens.ink, border: `2px solid ${tokens.ink}` },
    research: { bgcolor: 'transparent', border: `2px solid ${tokens.accent}` },
    review: { bgcolor: 'transparent', border: `2px dashed ${tokens.muted}` },
  }
  return <Box component="span" aria-hidden sx={{ display: 'inline-block', width: size, height: size, borderRadius: '50%', flexShrink: 0, boxSizing: 'border-box', ...style[status] }} />
}

export function MatrixLegend() {
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, fontSize: 13, color: tokens.ink2 }} aria-label={tr('적용 상태 범례', 'Status legend')}>
      {(Object.keys(LINK_STATUS_LABEL) as SkillLinkStatus[]).map((k) => (
        <Box key={k} sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
          <LinkStatusDot status={k} />
          {linkStatusLabel(k)}
        </Box>
      ))}
    </Box>
  )
}

interface Props {
  skills: Skill[]
  projects: ProjectItem[]
  categories: SkillCategory[]
  onOpenSkill: (id: string) => void
  onOpenProject: (id: string) => void
}

/** 행: 기술 · 열: 프로젝트. 칸을 누르면 그 프로젝트에서의 적용 사례를 보여 준다 */
export default function SkillMatrix({ skills, projects, categories, onOpenSkill, onOpenProject }: Props) {
  const [cell, setCell] = useState<{ el: HTMLElement; skill: Skill; project: ProjectItem } | null>(null)
  const rows = skills.filter((s) => s.relatedProjects.some((id) => projects.some((p) => p.id === id)))

  if (!rows.length) return <Typography sx={{ color: tokens.muted, py: 4 }}>{tr('조건에 맞는 프로젝트 연결 기술이 없어요.', 'No project-linked skills match these filters.')}</Typography>

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap', mb: 2 }}>
        <MatrixLegend />
        <Typography sx={{ fontSize: 12.5, color: tokens.muted }}>{tr('프로젝트 진행 상태 기준 · 칸을 누르면 적용 사례', 'Based on project status · select a cell to see the evidence')}</Typography>
      </Box>
      <Box sx={{ overflowX: 'auto', border: `1px solid ${tokens.line}`, borderRadius: 2, bgcolor: tokens.surface }} tabIndex={0} aria-label={tr('스킬 매트릭스 (가로 스크롤)', 'Skill matrix (scrolls horizontally)')}>
        <Box component="table" sx={{ borderCollapse: 'separate', borderSpacing: 0, width: '100%', minWidth: 200 + projects.length * 112 }}>
          <caption style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>{tr('기술별 프로젝트 적용 현황', 'How each skill is used across projects')}</caption>
          <thead>
            <tr>
              <Box component="th" scope="col" sx={{ position: 'sticky', left: 0, zIndex: 2, bgcolor: tokens.surface, textAlign: 'left', p: 1.5, fontSize: 12, color: tokens.muted, fontWeight: 600, borderBottom: `1px solid ${tokens.line}`, minWidth: 180 }}>
                {tr('기술 \\ 프로젝트', 'Skill \\ Project')}
              </Box>
              {projects.map((p) => (
                <Box component="th" scope="col" key={p.id} sx={{ p: 1, borderBottom: `1px solid ${tokens.line}`, verticalAlign: 'bottom' }}>
                  <ButtonBase onClick={() => onOpenProject(p.id)} sx={{ flexDirection: 'column', gap: 0.25, px: 1, py: 0.75, borderRadius: 1.5, '&:hover': { bgcolor: tokens.surfaceSunken } }}>
                    <Typography component="span" sx={{ fontSize: 13, fontWeight: 700, lineHeight: 1.3, textAlign: 'center' }}>
                      {p.title}
                    </Typography>
                    <Typography component="span" sx={{ fontSize: 11.5, color: tokens.muted }}>
                      {p.status}
                    </Typography>
                  </ButtonBase>
                </Box>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => {
              const cat = categoryOf(s, categories)
              return (
                <Box component="tr" key={s.id} sx={{ '&:hover td, &:hover th': { bgcolor: 'rgba(0,0,0,0.025)' } }}>
                  <Box component="th" scope="row" sx={{ position: 'sticky', left: 0, zIndex: 1, bgcolor: tokens.surface, textAlign: 'left', p: 0, borderBottom: `1px solid ${tokens.line}` }}>
                    <ButtonBase onClick={() => onOpenSkill(s.id)} sx={{ width: '100%', justifyContent: 'flex-start', gap: 1, px: 1.5, py: 1.1, fontSize: 14, fontWeight: 600 }}>
                      <Box component="span" sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: cat.color, flexShrink: 0 }} />
                      {s.name}
                    </ButtonBase>
                  </Box>
                  {projects.map((p) => {
                    const on = s.relatedProjects.includes(p.id)
                    const st = on ? linkStatus(s, p) : null
                    return (
                      <Box component="td" key={p.id} sx={{ textAlign: 'center', borderBottom: `1px solid ${tokens.line}`, p: 0.5 }}>
                        {st ? (
                          <ButtonBase
                            onClick={(e) => setCell({ el: e.currentTarget, skill: s, project: p })}
                            aria-label={`${s.name} — ${p.title}: ${linkStatusLabel(st)}`}
                            sx={{ width: 36, height: 36, borderRadius: '50%', '&:hover': { bgcolor: tokens.surfaceSunken } }}
                          >
                            <LinkStatusDot status={st} size={13} />
                          </ButtonBase>
                        ) : (
                          <Box component="span" aria-label={tr('해당 없음', 'Not applicable')} sx={{ color: tokens.lineStrong, fontSize: 12 }}>
                            ·
                          </Box>
                        )}
                      </Box>
                    )
                  })}
                </Box>
              )
            })}
          </tbody>
        </Box>
      </Box>

      <Popover
        open={!!cell}
        anchorEl={cell?.el}
        onClose={() => setCell(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
        slotProps={{ paper: { sx: { p: 2.25, maxWidth: 320, borderRadius: 2, border: `1px solid ${tokens.line}` } } }}
      >
        {cell && (
          <>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <LinkStatusDot status={linkStatus(cell.skill, cell.project)} />
              <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: tokens.ink2 }}>{linkStatusLabel(linkStatus(cell.skill, cell.project))}</Typography>
            </Box>
            <Typography sx={{ fontSize: 16, fontWeight: 700, mt: 0.75 }}>
              {cell.skill.name} × {cell.project.title}
            </Typography>
            <Typography sx={{ fontSize: 12, color: tokens.muted, mt: 1.25 }}>{tr('이 기술의 적용 사례', 'Where this skill was used')}</Typography>
            <Box component="ul" sx={{ m: 0, mt: 0.5, pl: 2.25, fontSize: 14, color: tokens.ink2, display: 'grid', gap: 0.4 }}>
              {(cell.skill.evidence.length ? cell.skill.evidence : [cell.skill.application]).map((e) => (
                <li key={e}>{e}</li>
              ))}
            </Box>
            <Box sx={{ display: 'flex', gap: 1, mt: 1.75 }}>
              <Button size="small" variant="outlined" onClick={() => { onOpenSkill(cell.skill.id); setCell(null) }}>
                {tr('스킬 상세', 'Skill details')}
              </Button>
              <Button size="small" onClick={() => { onOpenProject(cell.project.id); setCell(null) }}>
                {tr('프로젝트 보기', 'View project')}
              </Button>
            </Box>
          </>
        )}
      </Popover>
    </Box>
  )
}
