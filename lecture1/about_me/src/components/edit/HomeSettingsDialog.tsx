import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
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
import StarRoundedIcon from '@mui/icons-material/StarRounded'
import StarOutlineRoundedIcon from '@mui/icons-material/StarOutlineRounded'
import { Reorder, useDragControls } from 'motion/react'
import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAboutMe } from '../../context/AboutMeContext'
import { usePortfolioAdmin } from '../../context/PortfolioContext'
import type { HomeSkillSort, Metric } from '../../data/types'
import { createContentSummary, getFeaturedProjects, sectionsInHomeOrder } from '../../lib/portfolio'
import { getHomeSkills, projectsOf } from '../../lib/skills'
import { tokens } from '../../theme'
import { newId } from './fields'

/** 다른 화면(Home 미리보기 배너 등)에서 이 창을 열 때 보내는 이벤트 */
export const OPEN_HOME_SETTINGS = 'about-me:open-home-settings'

const SORTS: { value: HomeSkillSort; label: string }[] = [
  { value: 'featured', label: '대표 스킬 먼저 → 지정 순서' },
  { value: 'custom', label: '관리자 지정 순서' },
  { value: 'level', label: '숙련도 높은 순 (미평가는 뒤)' },
  { value: 'balanced', label: '카테고리별 균형 선택' },
]

/** 드래그 손잡이 + 위/아래 버튼이 있는 한 줄 */
function Row({ id, index, count, onMove, children }: { id: string; index: number; count: number; onMove: (from: number, to: number) => void; children: ReactNode }) {
  const controls = useDragControls()
  return (
    <Reorder.Item value={id} dragListener={false} dragControls={controls} style={{ listStyle: 'none' }}>
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start', p: 1.25, border: `1px solid ${tokens.line}`, borderRadius: 2, bgcolor: tokens.surface, mb: 1 }}>
        <Box
          onPointerDown={(e) => controls.start(e)}
          aria-label="끌어서 순서 바꾸기"
          sx={{ cursor: 'grab', touchAction: 'none', color: tokens.muted, pt: 0.75, display: 'flex' }}
        >
          <DragIndicatorRoundedIcon fontSize="small" />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>{children}</Box>
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <IconButton size="small" aria-label="위로" disabled={index === 0} onClick={() => onMove(index, index - 1)}>
            <ArrowUpwardRoundedIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" aria-label="아래로" disabled={index === count - 1} onClick={() => onMove(index, index + 1)}>
            <ArrowDownwardRoundedIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>
    </Reorder.Item>
  )
}

const moved = <T,>(arr: T[], from: number, to: number) => {
  const next = [...arr]
  const [x] = next.splice(from, 1)
  next.splice(to, 0, x)
  return next
}

function LayoutTab() {
  const { draft } = useAboutMe()
  const admin = usePortfolioAdmin()
  const ordered = sectionsInHomeOrder(draft.sections)
  const ids = ordered.map((s) => s.id)
  const h = draft.homeSettings
  const sw = (key: 'showProfile' | 'showMetrics' | 'showResearch', label: string, hint: string) => (
    <FormControlLabel
      control={<Switch checked={h[key]} onChange={(e) => admin.updateHomeSettings({ [key]: e.target.checked })} />}
      label={
        <Box>
          <Typography sx={{ fontSize: 14.5, fontWeight: 600 }}>{label}</Typography>
          <Typography sx={{ fontSize: 12.5, color: tokens.muted }}>{hint}</Typography>
        </Box>
      }
      sx={{ alignItems: 'flex-start', m: 0, gap: 1, '& .MuiSwitch-root': { mt: -0.5 } }}
    />
  )
  return (
    <Box sx={{ display: 'grid', gap: 3 }}>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2 }}>
        {sw('showProfile', '프로필 카드', '사진·이름·학위·소속·연락처')}
        {sw('showMetrics', '성과 지표', '각 지표의 Home 표시는 ‘성과 지표’ 탭에서')}
        {sw('showResearch', '연구 관심 분야', '현재 연구 분야 + 미래 관심 분야')}
      </Box>
      <Box>
        <Typography sx={{ fontWeight: 700, fontSize: 14.5 }}>섹션 — Home 표시·순서·제목·요약</Typography>
        <Typography sx={{ fontSize: 12.5, color: tokens.muted, mb: 1.5 }}>
          끌거나 화살표로 Home 순서를 바꿔요 (About Me 탭 순서와는 별개). 요약을 비워 두면 본문에서 문장 단위로 자동 요약해요.
        </Typography>
        <Reorder.Group axis="y" values={ids} onReorder={admin.reorderHomeSections} style={{ padding: 0, margin: 0 }}>
          {ordered.map((s, i) => (
            <Row key={s.id} id={s.id} index={i} count={ordered.length} onMove={(a, b) => admin.reorderHomeSections(moved(ids, a, b))}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                <Switch
                  size="small"
                  checked={s.showInHome}
                  onChange={(e) => admin.updateSection(s.id, { showInHome: e.target.checked })}
                  slotProps={{ input: { 'aria-label': `${s.title} Home 표시` } }}
                />
                <Typography className="mono" sx={{ fontSize: 11.5, color: tokens.muted }}>
                  {s.kind}
                </Typography>
                <Typography sx={{ fontSize: 13, color: s.showInHome ? tokens.sageInk : tokens.muted, fontWeight: 700 }}>{s.showInHome ? 'Home 표시' : 'Home 숨김'}</Typography>
              </Box>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1, mt: 1 }}>
                <TextField size="small" label="제목" value={s.title} onChange={(e) => admin.updateSection(s.id, { title: e.target.value })} error={!s.title.trim()} />
                <TextField size="small" label="영문 소제목" value={s.heading} onChange={(e) => admin.updateSection(s.id, { heading: e.target.value })} />
              </Box>
              <TextField
                size="small"
                fullWidth
                multiline
                minRows={2}
                label="Home 요약 (2~3줄)"
                value={s.summary ?? ''}
                placeholder={createContentSummary(s.content) || '본문이 없어요'}
                onChange={(e) => admin.updateSection(s.id, { summary: e.target.value })}
                helperText={s.summary?.trim() ? `${s.summary.trim().length}자` : '비어 있음 → 자동 요약(회색 글자)이 Home 에 나가요'}
                sx={{ mt: 1 }}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Row>
          ))}
        </Reorder.Group>
      </Box>
    </Box>
  )
}

function SkillsProjectsTab({ onManageSkills }: { onManageSkills: () => void }) {
  const { draft } = useAboutMe()
  const admin = usePortfolioAdmin()
  const h = draft.homeSettings
  const projects = [...projectsOf(draft, true)].sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99))
  const ids = projects.map((p) => p.id)
  const shownSkills = getHomeSkills(undefined, draft)
  const shownProjects = getFeaturedProjects(draft)
  return (
    <Box sx={{ display: 'grid', gap: 3.5 }}>
      <Box sx={{ display: 'grid', gap: 2 }}>
        <Typography sx={{ fontWeight: 700, fontSize: 14.5 }}>대표 스킬</Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '160px 1fr' }, gap: 1.5 }}>
          <TextField select size="small" label="표시 개수" value={h.maxSkills} onChange={(e) => admin.updateHomeSettings({ maxSkills: Number(e.target.value) })}>
            {[...new Set([4, 6, 8, 9, 12, 16, h.maxSkills])].sort((a, b) => a - b).map((n) => (
              <MenuItem key={n} value={n}>
                {n}개
              </MenuItem>
            ))}
          </TextField>
          <TextField select size="small" label="정렬·선택 방식" value={h.skillSortBy} onChange={(e) => admin.updateHomeSettings({ skillSortBy: e.target.value as HomeSkillSort })}>
            {SORTS.map((s) => (
              <MenuItem key={s.value} value={s.value}>
                {s.label}
              </MenuItem>
            ))}
          </TextField>
        </Box>
        <Alert severity="info" action={<Button size="small" onClick={onManageSkills}>스킬 관리</Button>}>
          지금 Home: {shownSkills.map((s) => s.name).join(', ') || '없음'}. 어떤 스킬을 후보로 둘지(홈 표시)·대표 지정·순서는 스킬 관리에서 바꿔요.
        </Alert>
      </Box>

      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', mb: 1.5 }}>
          <Typography sx={{ fontWeight: 700, fontSize: 14.5 }}>대표 프로젝트</Typography>
          <TextField select size="small" label="표시 개수" value={h.maxProjects} onChange={(e) => admin.updateHomeSettings({ maxProjects: Number(e.target.value) })} sx={{ width: 140 }}>
            {[...new Set([2, 3, 4, 6, 8, h.maxProjects])].sort((a, b) => a - b).map((n) => (
              <MenuItem key={n} value={n}>
                {n}개
              </MenuItem>
            ))}
          </TextField>
        </Box>
        <Typography sx={{ fontSize: 12.5, color: tokens.muted, mb: 1.5 }}>
          ★ 대표 프로젝트가 먼저, 그다음 이 순서대로 {h.maxProjects}개가 Home 에 나가요. 비공개 프로젝트는 방문자에게 어디에도 보이지 않아요. 지금 Home: {shownProjects.map((p) => p.title).join(', ')}
        </Typography>
        <Reorder.Group axis="y" values={ids} onReorder={admin.reorderHomeProjects} style={{ padding: 0, margin: 0 }}>
          {projects.map((p, i) => (
            <Row key={p.id} id={p.id} index={i} count={projects.length} onMove={(a, b) => admin.reorderHomeProjects(moved(ids, a, b))}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                <Tooltip title={p.featured ? '대표 프로젝트 해제' : '대표 프로젝트로 지정'}>
                  <IconButton size="small" aria-label={`${p.title} 대표 지정`} aria-pressed={!!p.featured} onClick={() => admin.updateProject(p.id, { featured: !p.featured })}>
                    {p.featured ? <StarRoundedIcon sx={{ color: tokens.accent }} /> : <StarOutlineRoundedIcon />}
                  </IconButton>
                </Tooltip>
                <Box sx={{ flex: 1, minWidth: 140 }}>
                  <Typography sx={{ fontWeight: 700, fontSize: 14.5 }}>{p.title}</Typography>
                  <Typography sx={{ fontSize: 12, color: tokens.muted }}>
                    {p.status} · 화면 {p.images.length}장
                  </Typography>
                </Box>
                <FormControlLabel
                  control={<Switch size="small" checked={p.isPublished !== false} onChange={(e) => admin.updateProject(p.id, { isPublished: e.target.checked })} />}
                  label={<Typography sx={{ fontSize: 13 }}>공개</Typography>}
                />
                <FormControlLabel
                  control={<Switch size="small" checked={p.showInHome !== false} disabled={p.isPublished === false} onChange={(e) => admin.updateProject(p.id, { showInHome: e.target.checked })} />}
                  label={<Typography sx={{ fontSize: 13 }}>Home</Typography>}
                />
              </Box>
            </Row>
          ))}
        </Reorder.Group>
        <Typography sx={{ fontSize: 12.5, color: tokens.muted }}>이미지·설명은 About Me → 주요 연구 및 개발 활동 → 편집에서 바꿔요.</Typography>
      </Box>
    </Box>
  )
}

function MetricsTab() {
  const { draft, update } = useAboutMe()
  const metrics = draft.basicInfo.metrics
  const ids = metrics.map((m) => m.id)
  const setMetrics = (next: Metric[]) => update((d) => ({ ...d, basicInfo: { ...d.basicInfo, metrics: next } }))
  const patch = (id: string, p: Partial<Metric>) => setMetrics(metrics.map((m) => (m.id === id ? { ...m, ...p } : m)))
  return (
    <Box>
      <Typography sx={{ fontSize: 12.5, color: tokens.muted, mb: 1.5 }}>
        확인된 수치만 넣어 주세요. 학습·검토한 논문 수는 게재 실적과 헷갈리지 않도록 보조 문구와 측정 기준에 밝혀 두세요.
      </Typography>
      <Reorder.Group axis="y" values={ids} onReorder={(order) => setMetrics(order.map((id) => metrics.find((m) => m.id === id)!))} style={{ padding: 0, margin: 0 }}>
        {metrics.map((m, i) => (
          <Row key={m.id} id={m.id} index={i} count={metrics.length} onMove={(a, b) => setMetrics(moved(metrics, a, b))}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: '1.2fr 0.6fr 1fr auto auto' }, gap: 1, alignItems: 'center' }}>
              <TextField size="small" label="지표명" value={m.label} onChange={(e) => patch(m.id, { label: e.target.value })} error={!m.label.trim()} />
              <TextField size="small" label="수치" value={m.value} onChange={(e) => patch(m.id, { value: e.target.value })} placeholder="15+" error={!m.value.trim()} />
              <TextField size="small" label="보조 문구" value={m.caption ?? ''} onChange={(e) => patch(m.id, { caption: e.target.value })} />
              <FormControlLabel
                control={<Switch size="small" checked={m.showInHome !== false} onChange={(e) => patch(m.id, { showInHome: e.target.checked })} />}
                label={<Typography sx={{ fontSize: 13 }}>Home</Typography>}
              />
              <IconButton aria-label={`${m.label} 지표 삭제`} onClick={() => setMetrics(metrics.filter((x) => x.id !== m.id))}>
                <DeleteOutlineRoundedIcon fontSize="small" />
              </IconButton>
            </Box>
            <TextField size="small" fullWidth label="측정 기준 (Tooltip 설명)" value={m.note} onChange={(e) => patch(m.id, { note: e.target.value })} multiline sx={{ mt: 1 }} />
          </Row>
        ))}
      </Reorder.Group>
      <Button startIcon={<AddRoundedIcon />} onClick={() => setMetrics([...metrics, { id: newId('m'), label: '새 지표', value: '0', note: '', showInHome: true }])}>
        지표 추가
      </Button>
    </Box>
  )
}

/** Home 구성 관리 — 바뀐 내용은 draft 에만 들어가고, 편집 바의 ‘저장’을 눌러야 방문자에게 반영된다 */
export default function HomeSettingsDialog() {
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState(0)
  const fullScreen = useMediaQuery('(max-width:600px)')
  const navigate = useNavigate()
  const { dirty, discard } = useAboutMe()

  useEffect(() => {
    const onOpen = () => setOpen(true)
    window.addEventListener(OPEN_HOME_SETTINGS, onOpen)
    return () => window.removeEventListener(OPEN_HOME_SETTINGS, onOpen)
  }, [])

  return (
    <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="md" fullScreen={fullScreen} scroll="paper" aria-labelledby="home-settings-title">
      <DialogTitle id="home-settings-title" sx={{ pb: 0 }}>
        Home 구성
        <Tabs value={tab} onChange={(_, v: number) => setTab(v)} sx={{ mt: 1 }} variant="scrollable">
          <Tab label="구성·순서" />
          <Tab label="스킬·프로젝트" />
          <Tab label="성과 지표" />
        </Tabs>
      </DialogTitle>
      <DialogContent dividers sx={{ pt: 3 }}>
        {tab === 0 && <LayoutTab />}
        {tab === 1 && (
          <SkillsProjectsTab
            onManageSkills={() => {
              setOpen(false)
              navigate('/about?section=skills&manage=1')
            }}
          />
        )}
        {tab === 2 && <MetricsTab />}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 1.5, gap: 1, flexWrap: 'wrap' }}>
        <Typography sx={{ fontSize: 12.5, color: tokens.muted, mr: 'auto' }}>{dirty ? '저장하지 않은 변경이 있어요 — 편집 바에서 저장' : '변경 사항 없음'}</Typography>
        <Button color="inherit" disabled={!dirty} onClick={discard}>
          변경 취소
        </Button>
        <Button
          variant="outlined"
          onClick={() => {
            setOpen(false)
            navigate('/')
          }}
        >
          Home 미리보기
        </Button>
        <Button variant="contained" onClick={() => setOpen(false)}>
          닫기
        </Button>
      </DialogActions>
    </Dialog>
  )
}
