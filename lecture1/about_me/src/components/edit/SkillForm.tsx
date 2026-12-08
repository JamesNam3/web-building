import Alert from '@mui/material/Alert'
import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import Popover from '@mui/material/Popover'
import Slider from '@mui/material/Slider'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useEffect, useState } from 'react'
import { useAboutMe } from '../../context/AboutMeContext'
import type { Skill, SkillAssessment, SkillLinkStatus, SkillStatus } from '../../data/types'
import { ASSESSMENT_LABEL, LINK_STATUS_LABEL, levelTier, projectsOf, slugify, STATUS_LABEL } from '../../lib/skills'
import { tokens } from '../../theme'
import SkillIcon, { LUCIDE_ICONS } from '../skills/SkillIcon'
import { cleanLines, LinesField } from './fields'

const blank = (category: string, order: number): Skill => ({
  id: '',
  icon: 'lucide:sparkles',
  name: '',
  level: 70,
  category,
  description: '',
  application: '',
  evidence: [],
  relatedProjects: [],
  showInHome: false,
  featured: false,
  displayOrder: order,
  assessmentType: 'self-assessed',
  status: 'professional',
  updatedAt: null,
})

/** 스킬 추가·수정. skillId === 'new' 이면 추가 */
export default function SkillForm({ skillId, onClose }: { skillId: string | null; onClose: () => void }) {
  const { draft, update } = useAboutMe()
  const fullScreen = useMediaQuery('(max-width:600px)')
  const [form, setForm] = useState<Skill | null>(null)
  const [error, setError] = useState('')
  const [iconAnchor, setIconAnchor] = useState<HTMLElement | null>(null)
  const isNew = skillId === 'new'

  useEffect(() => {
    if (!skillId) return setForm(null)
    const maxOrder = Math.max(0, ...draft.skills.map((s) => s.displayOrder))
    setForm(isNew ? blank(draft.skillCategories[0]?.id ?? '', maxOrder + 1) : (draft.skills.find((s) => s.id === skillId) ?? null))
    setError('')
    // 열 때만 draft 에서 복사
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skillId])

  if (!form) return null
  const set = <K extends keyof Skill>(k: K, v: Skill[K]) => setForm((f) => (f ? { ...f, [k]: v } : f))
  const projects = projectsOf(draft, true)
  const otherSkills = draft.skills.filter((s) => s.id !== form.id && s.status !== 'interest')
  const evaluated = form.level !== null

  const apply = () => {
    const name = form.name.trim()
    if (!name) return setError('기술명을 입력해 주세요.')
    if (!draft.skillCategories.some((c) => c.id === form.category)) return setError('카테고리를 골라 주세요.')
    let id = form.id
    if (isNew) {
      id = slugify(name)
      while (draft.skills.some((s) => s.id === id)) id = `${id}-2`
    }
    if (draft.skills.some((s) => s.id !== id && s.name.trim().toLowerCase() === name.toLowerCase())) return setError('같은 이름의 기술이 이미 있어요.')
    const status: SkillStatus = form.status
    const next: Skill = {
      ...form,
      id,
      name,
      level: status === 'interest' || !evaluated ? null : Math.round(Math.min(100, Math.max(0, form.level ?? 0))),
      assessmentType: status === 'interest' || !evaluated ? 'not-evaluated' : form.assessmentType === 'not-evaluated' ? 'self-assessed' : form.assessmentType,
      description: form.description.trim() || form.application.trim(),
      application: form.application.trim(),
      evidence: cleanLines(form.evidence),
      projectStatus: Object.fromEntries(Object.entries(form.projectStatus ?? {}).filter(([pid]) => form.relatedProjects.includes(pid))),
      showInHome: status === 'interest' ? false : form.showInHome,
      featured: status === 'interest' ? false : form.featured,
      updatedAt: new Date().toISOString(),
    }
    if (!next.relatedSkills?.length) delete next.relatedSkills
    if (!Object.keys(next.projectStatus ?? {}).length) delete next.projectStatus
    update((d) => ({ ...d, skills: isNew ? [...d.skills, next] : d.skills.map((s) => (s.id === next.id ? next : s)) }))
    onClose()
  }

  return (
    <Dialog open={!!skillId} onClose={onClose} fullWidth maxWidth="md" fullScreen={fullScreen} scroll="paper" aria-labelledby="skill-form-title">
      <DialogTitle id="skill-form-title">{isNew ? '스킬 추가' : `스킬 편집 · ${form.name}`}</DialogTitle>
      <DialogContent dividers sx={{ display: 'grid', gap: 2.5, pt: 3 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'auto 1fr 1fr' }, gap: 2, alignItems: 'start' }}>
          <Tooltip title="Lucide 아이콘 고르기">
            <IconButton aria-label="아이콘 고르기" onClick={(e) => setIconAnchor(e.currentTarget)} sx={{ p: 0.5, justifySelf: 'start' }}>
              <SkillIcon icon={form.icon} name={form.name || '?'} color={draft.skillCategories.find((c) => c.id === form.category)?.color ?? tokens.ink} size={48} />
            </IconButton>
          </Tooltip>
          <TextField label="기술명" value={form.name} onChange={(e) => set('name', e.target.value)} required helperText={isNew ? `id: ${form.name ? slugify(form.name) : '자동 생성'}` : `id: ${form.id}`} />
          <TextField
            label="아이콘"
            value={form.icon}
            onChange={(e) => set('icon', e.target.value)}
            helperText="si:react (공식 로고) · lucide:brain · 이미지 URL"
          />
        </Box>
        <Popover open={!!iconAnchor} anchorEl={iconAnchor} onClose={() => setIconAnchor(null)} slotProps={{ paper: { sx: { p: 1.5, maxWidth: 380 } } }}>
          <Typography variant="caption" sx={{ color: tokens.muted, display: 'block', mb: 1 }}>
            일반 아이콘 (Lucide). 기술 로고는 simpleicons.org 의 이름을 si:이름 으로 입력하세요.
          </Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 0.5 }}>
            {Object.entries(LUCIDE_ICONS).map(([name, Icon]) => (
              <Tooltip key={name} title={name}>
                <IconButton
                  size="small"
                  aria-label={name}
                  onClick={() => {
                    set('icon', `lucide:${name}`)
                    setIconAnchor(null)
                  }}
                  sx={{ bgcolor: form.icon === `lucide:${name}` ? tokens.accentSoft : 'transparent' }}
                >
                  <Icon size={18} strokeWidth={1.75} />
                </IconButton>
              </Tooltip>
            ))}
          </Box>
        </Popover>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 2 }}>
          <TextField select label="카테고리" value={form.category} onChange={(e) => set('category', e.target.value)}>
            {draft.skillCategories.map((c) => (
              <MenuItem key={c.id} value={c.id}>
                {c.ko} · {c.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField select label="상태" value={form.status} onChange={(e) => set('status', e.target.value as SkillStatus)}>
            {(Object.keys(STATUS_LABEL) as SkillStatus[]).map((k) => (
              <MenuItem key={k} value={k}>
                {STATUS_LABEL[k]}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="평가 방식"
            value={evaluated ? form.assessmentType : 'not-evaluated'}
            disabled={!evaluated || form.status === 'interest'}
            onChange={(e) => set('assessmentType', e.target.value as SkillAssessment)}
          >
            {(Object.keys(ASSESSMENT_LABEL) as SkillAssessment[]).map((k) => (
              <MenuItem key={k} value={k} disabled={k === 'not-evaluated'}>
                {ASSESSMENT_LABEL[k]}
              </MenuItem>
            ))}
          </TextField>
        </Box>

        {form.status !== 'interest' && (
          <Box sx={{ border: `1px solid ${tokens.line}`, borderRadius: 2, p: 2, bgcolor: tokens.bg }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
              <FormControlLabel
                control={<Switch checked={evaluated} onChange={(e) => set('level', e.target.checked ? (form.level ?? 70) : null)} />}
                label={evaluated ? '숙련도 평가함' : '미평가 (Not Evaluated)'}
              />
              <Typography className="mono" sx={{ fontWeight: 600 }}>
                {evaluated ? `${form.level}% · ${levelTier(form.level)}` : 'Not Evaluated'}
              </Typography>
            </Box>
            {evaluated && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
                <Slider
                  value={form.level ?? 0}
                  min={0}
                  max={100}
                  step={1}
                  onChange={(_, v) => set('level', v as number)}
                  aria-label="숙련도"
                  marks={[40, 60, 70, 80, 90].map((v) => ({ value: v }))}
                  sx={{ color: tokens.sage }}
                />
                <TextField
                  size="small"
                  type="number"
                  value={form.level ?? 0}
                  onChange={(e) => set('level', Math.min(100, Math.max(0, Number(e.target.value) || 0)))}
                  slotProps={{ htmlInput: { min: 0, max: 100, 'aria-label': '숙련도 수치' } }}
                  sx={{ width: 90 }}
                />
              </Box>
            )}
          </Box>
        )}

        <TextField label="설명 (툴팁·상세)" value={form.description} onChange={(e) => set('description', e.target.value)} multiline minRows={2} />
        <TextField label="주요 활용 분야" value={form.application} onChange={(e) => set('application', e.target.value)} />
        <LinesField label="실제 적용 사례·평가 근거" value={form.evidence} onChange={(v) => set('evidence', v)} />

        <Autocomplete
          multiple
          options={projects.map((p) => p.id)}
          value={form.relatedProjects}
          onChange={(_, v) => set('relatedProjects', v)}
          getOptionLabel={(id) => projects.find((p) => p.id === id)?.title ?? id}
          renderInput={(params) => <TextField {...params} label="관련 프로젝트" />}
        />
        {form.relatedProjects.length > 0 && (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
            {form.relatedProjects.map((pid) => {
              const p = projects.find((x) => x.id === pid)
              return (
                <TextField
                  key={pid}
                  select
                  size="small"
                  label={`${p?.title ?? pid} 적용 상태`}
                  value={form.projectStatus?.[pid] ?? 'auto'}
                  onChange={(e) => {
                    const v = e.target.value
                    const nextMap = { ...(form.projectStatus ?? {}) }
                    if (v === 'auto') delete nextMap[pid]
                    else nextMap[pid] = v as SkillLinkStatus
                    set('projectStatus', nextMap)
                  }}
                >
                  <MenuItem value="auto">자동 (프로젝트 상태: {p?.status ?? '-'})</MenuItem>
                  {(Object.keys(LINK_STATUS_LABEL) as SkillLinkStatus[]).map((k) => (
                    <MenuItem key={k} value={k}>
                      {LINK_STATUS_LABEL[k]}
                    </MenuItem>
                  ))}
                </TextField>
              )
            })}
          </Box>
        )}

        <Autocomplete
          multiple
          options={otherSkills.map((s) => s.id)}
          value={form.relatedSkills ?? []}
          onChange={(_, v) => set('relatedSkills', v)}
          getOptionLabel={(id) => draft.skills.find((s) => s.id === id)?.name ?? id}
          renderInput={(params) => <TextField {...params} label="구성 세부 기술 (종합 역량일 때)" />}
        />

        {form.status !== 'interest' && (
          <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
            <FormControlLabel control={<Switch checked={form.showInHome} onChange={(e) => set('showInHome', e.target.checked)} />} label="홈 화면에 표시" />
            <FormControlLabel control={<Switch checked={form.featured} onChange={(e) => set('featured', e.target.checked)} />} label="대표 스킬로 강조" />
          </Box>
        )}
        {error && <Alert severity="error">{error}</Alert>}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button color="inherit" onClick={onClose}>
          취소
        </Button>
        <Button variant="contained" onClick={apply}>
          적용
        </Button>
      </DialogActions>
    </Dialog>
  )
}
