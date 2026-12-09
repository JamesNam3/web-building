import { dateLocale, tr } from '../../i18n'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import NorthEastRoundedIcon from '@mui/icons-material/NorthEastRounded'
import StarRoundedIcon from '@mui/icons-material/StarRounded'
import { useState } from 'react'
import type { AboutMeData, Skill } from '../../data/types'
import { assessmentLabel, categoryOf, linkStatusLabel, linkStatus, projectsOf, statusLabel } from '../../lib/skills'
import { tokens } from '../../theme'
import LevelMeter from './LevelMeter'
import SkillIcon from './SkillIcon'
import { LinkStatusDot } from './SkillMatrix'

interface Props {
  skill: Skill | null
  data: AboutMeData
  onClose: () => void
  onOpenProject: (id: string) => void
  onOpenSkill: (id: string) => void
  /** 편집 모드에서만 넘어온다 */
  onEdit?: (id: string) => void
  onDelete?: (id: string) => void
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Box component="section" sx={{ mt: 3 }}>
      <Typography component="h3" className="mono" sx={{ fontSize: 11.5, letterSpacing: '0.08em', textTransform: 'uppercase', color: tokens.muted, mb: 1.25 }}>
        {title}
      </Typography>
      {children}
    </Box>
  )
}

/** 스킬 상세 — 설명, 활용 분야, 적용 사례, 관련 프로젝트(상태 포함), 세부 기술 */
export default function SkillDialog({ skill, data, onClose, onOpenProject, onOpenSkill, onEdit, onDelete }: Props) {
  const fullScreen = useMediaQuery('(max-width:600px)')
  const [last, setLast] = useState(skill)
  if (skill && skill !== last) setLast(skill)
  const s = skill ?? last // 닫히는 동안 내용 유지
  if (!s) return null

  const cat = categoryOf(s, data.skillCategories)
  const projects = projectsOf(data).filter((p) => s.relatedProjects.includes(p.id))
  const parts = (s.relatedSkills ?? []).map((id) => data.skills.find((x) => x.id === id)).filter((x): x is Skill => !!x)
  const interest = s.status === 'interest'

  return (
    <Dialog open={!!skill} onClose={onClose} fullWidth maxWidth="sm" fullScreen={fullScreen} scroll="body" aria-labelledby="skill-dialog-title">
      <DialogContent sx={{ p: { xs: 3, md: 4.5 }, position: 'relative' }}>
        <IconButton aria-label={tr('닫기', 'Close')} onClick={onClose} sx={{ position: 'absolute', top: 12, right: 12 }}>
          <CloseRoundedIcon />
        </IconButton>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', pr: 5 }}>
          <SkillIcon icon={s.icon} name={s.name} color={cat.color} size={56} />
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontSize: 12.5, color: tokens.muted, display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <Box component="span" sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: cat.color }} />
              {cat.name}
            </Typography>
            <Typography id="skill-dialog-title" component="h2" sx={{ fontSize: { xs: 24, md: 28 }, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.2, mt: 0.25 }}>
              {s.name}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 2.5 }}>
          <Chip size="small" label={statusLabel(s.status)} sx={{ bgcolor: interest ? tokens.surfaceSunken : tokens.sageSoft, color: interest ? tokens.ink2 : tokens.sageInk, fontWeight: 700 }} />
          {!interest && <Chip size="small" variant="outlined" label={assessmentLabel(s.assessmentType)} />}
          {s.featured && <Chip size="small" icon={<StarRoundedIcon sx={{ color: `${tokens.accent} !important` }} />} label={tr('대표 스킬', 'Featured skill')} sx={{ bgcolor: tokens.accentSoft, fontWeight: 700 }} />}
          {s.showInHome && !interest && <Chip size="small" variant="outlined" label={tr('홈 화면 표시', 'Shown on Home')} />}
        </Box>

        {!interest && (
          <Box sx={{ mt: 3, p: 2, borderRadius: 2, bgcolor: tokens.bg, border: `1px solid ${tokens.line}` }}>
            <LevelMeter level={s.level} display={data.skillSettings.levelDisplay} composite={s.relatedSkills?.length} />
            <Typography sx={{ fontSize: 12, color: tokens.muted, mt: 1.25 }}>
              {s.level === null
                ? s.relatedSkills?.length
                  ? tr('종합 역량이라 별도 수치를 매기지 않고, 아래 세부 기술과 프로젝트로 보여 줍니다.', 'This is a composite skill, so it has no score of its own. It is shown through the skills and projects below.')
                  : tr('아직 숙련도를 평가하지 않은 기술입니다.', 'Proficiency has not been evaluated yet.')
                : s.assessmentType === 'verified'
                  ? tr('외부 근거로 확인한 수준입니다.', 'Level confirmed by external evidence.')
                  : tr('숙련도는 공인된 평가 결과가 아닌 본인의 자기평가 지표입니다.', 'Proficiency is my own self-assessment, not a certified evaluation.')}
            </Typography>
          </Box>
        )}

        <Typography sx={{ fontSize: 16, mt: 3, color: tokens.ink }}>{s.description}</Typography>
        {s.application && s.application !== s.description && (
          <Block title={tr('Application · 주요 활용 분야', 'Application')}>
            <Typography sx={{ fontSize: 15, color: tokens.ink2 }}>{s.application}</Typography>
          </Block>
        )}

        {!interest && (
          <Block title={tr('Evidence · 실제 적용 사례', 'Evidence')}>
            {s.evidence.length ? (
              <Box component="ul" sx={{ m: 0, pl: 2.25, display: 'grid', gap: 0.6, fontSize: 15, '& li::marker': { color: tokens.sage } }}>
                {s.evidence.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </Box>
            ) : (
              <Typography sx={{ fontSize: 14, color: tokens.muted }}>{tr('아직 등록된 적용 사례가 없어요.', 'No evidence added yet.')}</Typography>
            )}
          </Block>
        )}

        {projects.length > 0 && (
          <Block title={tr('Projects · 관련 연구·개발', 'Related Projects')}>
            <Box sx={{ display: 'grid', gap: 1 }}>
              {projects.map((p) => {
                const st = linkStatus(s, p)
                return (
                  <ButtonBase
                    key={p.id}
                    onClick={() => onOpenProject(p.id)}
                    sx={{
                      justifyContent: 'flex-start',
                      textAlign: 'left',
                      gap: 1.5,
                      p: 1.5,
                      borderRadius: 2,
                      border: `1px solid ${tokens.line}`,
                      '&:hover': { borderColor: tokens.lineStrong, bgcolor: 'rgba(0,0,0,0.025)' },
                    }}
                  >
                    <LinkStatusDot status={st} />
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography sx={{ fontSize: 15, fontWeight: 700 }}>{p.title}</Typography>
                      <Typography sx={{ fontSize: 13, color: tokens.muted }} noWrap>
                        {linkStatusLabel(st)} · {p.subtitle}
                      </Typography>
                    </Box>
                    <NorthEastRoundedIcon sx={{ fontSize: 16, color: tokens.muted }} />
                  </ButtonBase>
                )
              })}
            </Box>
          </Block>
        )}

        {parts.length > 0 && (
          <Block title={tr('Built with · 구성 세부 기술', 'Built with')}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
              {parts.map((p) => (
                <Chip key={p.id} label={p.name} size="small" onClick={() => onOpenSkill(p.id)} sx={{ fontFamily: tokens.mono, fontSize: 12, bgcolor: tokens.surfaceSunken }} />
              ))}
            </Box>
          </Block>
        )}

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 4, flexWrap: 'wrap' }}>
          <Typography className="mono" sx={{ fontSize: 11.5, color: tokens.muted, mr: 'auto' }}>
            {s.updatedAt ? `${tr('최종 수정', 'Last updated')} ${new Date(s.updatedAt).toLocaleDateString(dateLocale())}` : tr('초기 설정값', 'Initial value')}
          </Typography>
          {onDelete && (
            <Button color="inherit" size="small" startIcon={<DeleteOutlineRoundedIcon />} onClick={() => onDelete(s.id)}>
              삭제
            </Button>
          )}
          {onEdit && (
            <Button variant="outlined" size="small" startIcon={<EditOutlinedIcon />} onClick={() => onEdit(s.id)}>
              편집
            </Button>
          )}
        </Box>
      </DialogContent>
    </Dialog>
  )
}
