import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import IconButton from '@mui/material/IconButton'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import Switch from '@mui/material/Switch'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded'
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import DragIndicatorRoundedIcon from '@mui/icons-material/DragIndicatorRounded'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import StarRoundedIcon from '@mui/icons-material/StarRounded'
import StarOutlineRoundedIcon from '@mui/icons-material/StarOutlineRounded'
import { Reorder, useDragControls } from 'motion/react'
import { useState } from 'react'
import { useAboutMe } from '../../context/AboutMeContext'
import type { AboutMeData, Skill, SkillCategory, SkillSettings } from '../../data/types'
import { categoryOf, levelTier, slugify } from '../../lib/skills'
import { tokens } from '../../theme'
import SkillIcon from '../skills/SkillIcon'

interface Props {
  open: boolean
  onClose: () => void
  onEditSkill: (id: string) => void
  onDeleteSkill: (id: string) => void
}

const touch = (s: Skill): Skill => ({ ...s, updatedAt: new Date().toISOString() })

function Row({ skill, index, count, data, onEdit, onDelete, onMove, dragEnabled }: {
  skill: Skill
  index: number
  count: number
  data: AboutMeData
  onEdit: () => void
  onDelete: () => void
  onMove: (dir: -1 | 1) => void
  dragEnabled: boolean
}) {
  const { update } = useAboutMe()
  const controls = useDragControls()
  const cat = categoryOf(skill, data.skillCategories)
  const interest = skill.status === 'interest'
  const patch = (p: Partial<Skill>) => update((d) => ({ ...d, skills: d.skills.map((s) => (s.id === skill.id ? touch({ ...s, ...p }) : s)) }))

  const content = (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.75, sm: 1.25 }, py: 0.75, px: 1, bgcolor: tokens.surface, borderBottom: `1px solid ${tokens.line}` }}>
      <Box
        onPointerDown={(e) => dragEnabled && controls.start(e)}
        aria-hidden
        sx={{ cursor: dragEnabled ? 'grab' : 'not-allowed', color: dragEnabled ? tokens.muted : tokens.line, display: 'flex', touchAction: 'none' }}
      >
        <DragIndicatorRoundedIcon fontSize="small" />
      </Box>
      <SkillIcon icon={skill.icon} name={skill.name} color={cat.color} size={28} />
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography sx={{ fontSize: 14.5, fontWeight: 700 }} noWrap>
          {skill.name}
        </Typography>
        <Typography sx={{ fontSize: 12, color: tokens.muted }} noWrap>
          {cat.ko} · {interest ? 'Research Interest' : skill.level === null ? 'Not Evaluated' : `${skill.level}% ${levelTier(skill.level)}`}
        </Typography>
      </Box>
      {!interest && (
        <>
          <Tooltip title={skill.showInHome ? '홈에 표시 중' : '홈에 숨김'}>
            <Switch size="small" checked={skill.showInHome} onChange={(e) => patch({ showInHome: e.target.checked })} slotProps={{ input: { 'aria-label': `${skill.name} 홈 화면 표시` } }} />
          </Tooltip>
          <Tooltip title={skill.featured ? '대표 스킬 해제' : '대표 스킬로'}>
            <IconButton size="small" aria-label={`${skill.name} 대표 스킬 ${skill.featured ? '해제' : '지정'}`} aria-pressed={skill.featured} onClick={() => patch({ featured: !skill.featured })}>
              {skill.featured ? <StarRoundedIcon fontSize="small" sx={{ color: tokens.accent }} /> : <StarOutlineRoundedIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
        </>
      )}
      <Box sx={{ display: { xs: 'none', sm: 'flex' } }}>
        <IconButton size="small" aria-label="위로" disabled={!dragEnabled || index === 0} onClick={() => onMove(-1)}>
          <ArrowUpwardRoundedIcon fontSize="small" />
        </IconButton>
        <IconButton size="small" aria-label="아래로" disabled={!dragEnabled || index === count - 1} onClick={() => onMove(1)}>
          <ArrowDownwardRoundedIcon fontSize="small" />
        </IconButton>
      </Box>
      <IconButton size="small" aria-label={`${skill.name} 편집`} onClick={onEdit}>
        <EditOutlinedIcon fontSize="small" />
      </IconButton>
      <IconButton size="small" aria-label={`${skill.name} 삭제`} onClick={onDelete}>
        <DeleteOutlineRoundedIcon fontSize="small" />
      </IconButton>
    </Box>
  )

  return (
    <Reorder.Item value={skill.id} dragListener={false} dragControls={controls} style={{ listStyle: 'none', position: 'relative' }}>
      {content}
    </Reorder.Item>
  )
}

function SkillsTab({ onEditSkill, onDeleteSkill }: Pick<Props, 'onEditSkill' | 'onDeleteSkill'>) {
  const { draft, update } = useAboutMe()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('all')
  const ordered = [...draft.skills].sort((a, b) => a.displayOrder - b.displayOrder)
  const filtered = ordered.filter((s) => (cat === 'all' || s.category === cat) && s.name.toLowerCase().includes(q.trim().toLowerCase()))
  const dragEnabled = !q.trim() && cat === 'all'
  const homeCount = draft.skills.filter((s) => s.showInHome && s.status !== 'interest').length

  const reorder = (ids: string[]) =>
    update((d) => ({ ...d, skills: d.skills.map((s) => ({ ...s, displayOrder: ids.indexOf(s.id) + 1 })) }))
  const move = (i: number, dir: -1 | 1) => {
    const ids = ordered.map((s) => s.id)
    const j = i + dir
    ;[ids[i], ids[j]] = [ids[j], ids[i]]
    reorder(ids)
  }

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Alert severity={homeCount > draft.homeSettings.maxSkills ? 'warning' : 'info'} sx={{ py: 0.25 }}>
        홈 표시 {homeCount}개 중 {draft.homeSettings.maxSkills}개가 홈에 나와요 (정렬: Home 구성 설정). 순서는 손잡이(⋮⋮)를 끌거나 화살표로 바꿔요.
      </Alert>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        <TextField size="small" label="기술 검색" value={q} onChange={(e) => setQ(e.target.value)} sx={{ flex: 1, minWidth: 160 }} />
        <TextField size="small" select label="카테고리" value={cat} onChange={(e) => setCat(e.target.value)} sx={{ minWidth: 180 }} slotProps={{ select: { native: true } }}>
          <option value="all">전체</option>
          {draft.skillCategories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.ko}
            </option>
          ))}
        </TextField>
        <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => onEditSkill('new')}>
          스킬 추가
        </Button>
      </Box>
      {!dragEnabled && <Typography variant="caption" sx={{ color: tokens.muted }}>검색·필터 중에는 순서를 바꿀 수 없어요.</Typography>}
      <Reorder.Group axis="y" values={filtered.map((s) => s.id)} onReorder={dragEnabled ? reorder : () => {}} style={{ margin: 0, padding: 0, border: `1px solid ${tokens.line}`, borderRadius: 8, overflow: 'hidden' }}>
        {filtered.map((s) => (
          <Row
            key={s.id}
            skill={s}
            index={ordered.indexOf(s)}
            count={ordered.length}
            data={draft}
            dragEnabled={dragEnabled}
            onEdit={() => onEditSkill(s.id)}
            onDelete={() => onDeleteSkill(s.id)}
            onMove={(dir) => move(ordered.indexOf(s), dir)}
          />
        ))}
      </Reorder.Group>
    </Box>
  )
}

function CategoriesTab() {
  const { draft, update } = useAboutMe()
  const [msg, setMsg] = useState('')
  const set = (id: string, p: Partial<SkillCategory>) => update((d) => ({ ...d, skillCategories: d.skillCategories.map((c) => (c.id === id ? { ...c, ...p } : c)) }))
  const remove = (c: SkillCategory) => {
    const n = draft.skills.filter((s) => s.category === c.id).length
    if (n) return setMsg(`'${c.ko}'에 스킬 ${n}개가 있어요. 스킬을 다른 카테고리로 옮기거나 지운 뒤 삭제해 주세요.`)
    if (!window.confirm(`'${c.ko}' 카테고리를 삭제할까요?`)) return
    update((d) => ({
      ...d,
      skillCategories: d.skillCategories.filter((x) => x.id !== c.id),
      skillSettings: { ...d.skillSettings, network: { ...d.skillSettings.network, nodes: d.skillSettings.network.nodes.map((nd) => ({ ...nd, categoryIds: nd.categoryIds.filter((x) => x !== c.id) })) } },
    }))
    setMsg('')
  }
  const add = () => {
    let id = slugify(`category ${draft.skillCategories.length + 1}`)
    while (draft.skillCategories.some((c) => c.id === id)) id = `${id}-2`
    update((d) => ({ ...d, skillCategories: [...d.skillCategories, { id, name: 'New Category', ko: '새 카테고리', description: '', color: '#5F6876' }] }))
  }
  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      {msg && <Alert severity="warning" onClose={() => setMsg('')}>{msg}</Alert>}
      {draft.skillCategories.map((c) => (
        <Box key={c.id} sx={{ display: 'grid', gridTemplateColumns: { xs: '44px 1fr auto', md: '44px 1.4fr 1fr 2fr auto' }, gap: 1, alignItems: 'center' }}>
          <Box component="input" type="color" value={c.color} onChange={(e) => set(c.id, { color: e.target.value })} aria-label={`${c.ko} 색상`} sx={{ width: 40, height: 36, border: `1px solid ${tokens.line}`, borderRadius: 1, p: 0.25, bgcolor: 'transparent', cursor: 'pointer' }} />
          <TextField size="small" label="영문 이름" value={c.name} onChange={(e) => set(c.id, { name: e.target.value })} />
          <TextField size="small" label="국문" value={c.ko} onChange={(e) => set(c.id, { ko: e.target.value })} sx={{ display: { xs: 'none', md: 'flex' } }} />
          <TextField size="small" label="설명" value={c.description} onChange={(e) => set(c.id, { description: e.target.value })} sx={{ display: { xs: 'none', md: 'flex' } }} />
          <IconButton aria-label={`${c.ko} 카테고리 삭제`} onClick={() => remove(c)}>
            <DeleteOutlineRoundedIcon fontSize="small" />
          </IconButton>
        </Box>
      ))}
      <Button startIcon={<AddRoundedIcon />} onClick={add} sx={{ justifySelf: 'start' }}>
        카테고리 추가
      </Button>
    </Box>
  )
}

function SettingsTab() {
  const { draft, update } = useAboutMe()
  const st = draft.skillSettings
  const set = (p: Partial<SkillSettings>) => update((d) => ({ ...d, skillSettings: { ...d.skillSettings, ...p } }))
  return (
    <Box sx={{ display: 'grid', gap: 3, maxWidth: 520 }}>
      <TextField
        type="number"
        label="홈 화면 대표 스킬 개수"
        value={draft.homeSettings.maxSkills}
        onChange={(e) => update((d) => ({ ...d, homeSettings: { ...d.homeSettings, maxSkills: Math.min(24, Math.max(1, Number(e.target.value) || 1)) } }))}
        slotProps={{ htmlInput: { min: 1, max: 24 } }}
        helperText="홈 표시가 켜진 스킬 중 이 개수만큼 보여요 (1~24). 정렬 방식은 Home 구성에서 바꿔요."
      />
      <Box>
        <Typography sx={{ fontWeight: 700, fontSize: 14, mb: 0.5 }}>숙련도 표시 방식</Typography>
        <RadioGroup value={st.levelDisplay} onChange={(e) => set({ levelDisplay: e.target.value as SkillSettings['levelDisplay'] })}>
          <FormControlLabel value="both" control={<Radio />} label="퍼센트 + 수준 (예: 90% · Expert)" />
          <FormControlLabel value="percent" control={<Radio />} label="퍼센트만" />
          <FormControlLabel value="level" control={<Radio />} label="수준만 (Expert, Advanced …)" />
        </RadioGroup>
      </Box>
      <Typography variant="caption" sx={{ color: tokens.muted }}>
        네트워크 영역 구성은 JSON 내보내기 → skillSettings.network 수정 → 가져오기로 바꿀 수 있어요.
      </Typography>
    </Box>
  )
}

/** 편집 모드 전용 스킬 관리 */
export default function SkillManager({ open, onClose, onEditSkill, onDeleteSkill }: Props) {
  const fullScreen = useMediaQuery('(max-width:700px)')
  const [tab, setTab] = useState(0)
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md" fullScreen={fullScreen} scroll="paper" aria-labelledby="skill-manager-title">
      <DialogTitle id="skill-manager-title" sx={{ pb: 0 }}>
        스킬 관리
        <Tabs value={tab} onChange={(_, v: number) => setTab(v)} sx={{ mt: 1 }}>
          <Tab label="스킬 · 순서" />
          <Tab label="카테고리" />
          <Tab label="표시 설정" />
        </Tabs>
      </DialogTitle>
      <DialogContent dividers sx={{ pt: 2.5 }}>
        {tab === 0 && <SkillsTab onEditSkill={onEditSkill} onDeleteSkill={onDeleteSkill} />}
        {tab === 1 && <CategoriesTab />}
        {tab === 2 && <SettingsTab />}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 1.5 }}>
        <Typography variant="caption" sx={{ color: tokens.muted, mr: 'auto' }}>
          바뀐 내용은 하단 편집 바의 ‘저장’을 눌러야 반영돼요.
        </Typography>
        <Button variant="contained" onClick={onClose}>
          닫기
        </Button>
      </DialogActions>
    </Dialog>
  )
}
