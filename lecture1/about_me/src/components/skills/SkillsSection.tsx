import { tr } from '../../i18n'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Collapse from '@mui/material/Collapse'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import InputAdornment from '@mui/material/InputAdornment'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded'
import HubOutlinedIcon from '@mui/icons-material/HubOutlined'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import TableChartOutlinedIcon from '@mui/icons-material/TableChartOutlined'
import TuneRoundedIcon from '@mui/icons-material/TuneRounded'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined'
import ViewListRoundedIcon from '@mui/icons-material/ViewListRounded'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAboutMe } from '../../context/AboutMeContext'
import type { AboutMeData, Skill } from '../../data/types'
import { categoryOf, getResearchInterests, levelFilters, projectsOf, removeSkill, sortSkills, type SkillSort } from '../../lib/skills'
import { tokens } from '../../theme'
import SkillForm from '../edit/SkillForm'
import SkillManager from '../edit/SkillManager'
import SkillCard from './SkillCard'
import SkillDialog from './SkillDialog'
import SkillIcon from './SkillIcon'
import SkillMatrix from './SkillMatrix'
import SkillNetwork from './SkillNetwork'

type View = 'card' | 'list' | 'network' | 'matrix'
const PAGE = 9

const sorts = (): { value: SkillSort; label: string }[] => [
  { value: 'featured', label: tr('대표 스킬 우선', 'Featured first') },
  { value: 'custom', label: tr('사용자 지정 순서', 'Custom order') },
  { value: 'level', label: tr('숙련도 높은 순', 'Highest proficiency') },
  { value: 'name', label: tr('이름순', 'Name') },
]

const TIER_GUIDE = [
  ['90–100%', 'Expert'],
  ['80–89%', 'Advanced'],
  ['70–79%', 'Proficient'],
  ['60–69%', 'Intermediate'],
  ['40–59%', 'Developing'],
  ['0–39%', 'Learning'],
]

interface Props {
  data: AboutMeData
  onOpenProject: (id: string) => void
}

/** Skills & Expertise — 탐색(검색·필터·정렬), 카드/목록/네트워크/매트릭스 보기, 연구 관심 분야 */
export default function SkillsSection({ data, onOpenProject }: Props) {
  const { editMode, update } = useAboutMe()
  const [params, setParams] = useSearchParams()
  const tablet = useMediaQuery('(max-width:899px)')
  const rootRef = useRef<HTMLDivElement>(null)

  const [view, setView] = useState<View>('card')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [minLevel, setMinLevel] = useState<number | null>(null)
  const [project, setProject] = useState('all')
  const [featuredOnly, setFeaturedOnly] = useState(false)
  const [researchOnly, setResearchOnly] = useState(false)
  const [sort, setSort] = useState<SkillSort>('featured')
  const [limit, setLimit] = useState(PAGE)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const [openSkill, setOpenSkill] = useState<string | null>(null)
  const [formId, setFormId] = useState<string | null>(null)
  const [managerOpen, setManagerOpen] = useState(() => params.get('manage') === '1')
  const [deleting, setDeleting] = useState<Skill | null>(null)

  const projects = useMemo(() => projectsOf(data, editMode), [data, editMode])
  const core = useMemo(() => data.skills.filter((s) => s.status !== 'interest'), [data.skills])
  const interests = getResearchInterests(data)
  const display = data.skillSettings.levelDisplay
  const usedCategories = data.skillCategories.filter((c) => core.some((s) => s.category === c.id))

  // 홈에서 ?skill=<id> 로 들어오면 해당 스킬 상세를 연다
  const deepLink = params.get('skill')
  useEffect(() => {
    if (!deepLink || !data.skills.some((s) => s.id === deepLink)) return
    setOpenSkill(deepLink)
    const t = window.setTimeout(() => rootRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deepLink])

  const closeSkill = () => {
    setOpenSkill(null)
    if (params.get('skill')) {
      const next = new URLSearchParams(params)
      next.delete('skill')
      setParams(next, { replace: true })
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = core.filter(
      (s) =>
        (category === 'all' || s.category === category) &&
        (minLevel === null || (s.level !== null && s.level >= minLevel)) &&
        (project === 'all' || s.relatedProjects.includes(project)) &&
        (!featuredOnly || s.featured) &&
        (!researchOnly || s.status === 'research') &&
        (!q || [s.name, s.application, s.description, categoryOf(s, data.skillCategories).ko].some((t) => t.toLowerCase().includes(q))),
    )
    return sortSkills(list, sort)
  }, [core, category, minLevel, project, featuredOnly, researchOnly, query, sort, data.skillCategories])

  // 조건이 바뀌면 처음 개수부터 다시
  useEffect(() => setLimit(PAGE), [category, minLevel, project, featuredOnly, researchOnly, query, sort])

  const activeFilters = Number(minLevel !== null) + Number(project !== 'all') + Number(featuredOnly) + Number(researchOnly)
  const reset = () => {
    setQuery('')
    setCategory('all')
    setMinLevel(null)
    setProject('all')
    setFeaturedOnly(false)
    setResearchOnly(false)
    setSort('featured')
  }

  const current = data.skills.find((s) => s.id === openSkill) ?? null
  const visible = view === 'card' || view === 'list' ? filtered.slice(0, limit) : filtered

  const extraFilters = (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
      <TextField select size="small" label={tr('숙련도', 'Proficiency')} value={minLevel ?? ''} onChange={(e) => setMinLevel(e.target.value === '' ? null : Number(e.target.value))} sx={{ minWidth: 170 }}>
        {levelFilters().map((f) => (
          <MenuItem key={f.label} value={f.min ?? ''}>
            {f.label}
          </MenuItem>
        ))}
      </TextField>
      <TextField select size="small" label={tr('관련 프로젝트', 'Related project')} value={project} onChange={(e) => setProject(e.target.value)} sx={{ minWidth: 170 }}>
        <MenuItem value="all">{tr('전체 프로젝트', 'All projects')}</MenuItem>
        {projects.map((p) => (
          <MenuItem key={p.id} value={p.id}>
            {p.title}
          </MenuItem>
        ))}
      </TextField>
      <TextField select size="small" label={tr('정렬', 'Sort')} value={sort} onChange={(e) => setSort(e.target.value as SkillSort)} sx={{ minWidth: 150 }}>
        {sorts().map((s) => (
          <MenuItem key={s.value} value={s.value}>
            {s.label}
          </MenuItem>
        ))}
      </TextField>
      <Chip label={tr('대표 스킬만', 'Featured only')} onClick={() => setFeaturedOnly((v) => !v)} variant={featuredOnly ? 'filled' : 'outlined'} aria-pressed={featuredOnly} sx={featuredOnly ? { bgcolor: tokens.navy, color: tokens.bg } : undefined} />
      <Chip label={tr('연구 분야만', 'Research only')} onClick={() => setResearchOnly((v) => !v)} variant={researchOnly ? 'filled' : 'outlined'} aria-pressed={researchOnly} sx={researchOnly ? { bgcolor: tokens.navy, color: tokens.bg } : undefined} />
    </Box>
  )

  return (
    <Box ref={rootRef} sx={{ mt: 4, scrollMarginTop: 128 }}>
      {/* 자기평가 안내 + 관리자 도구 */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', mb: 3 }}>
        <Tooltip
          title={
            <Box>
              <Box component="strong">{tr('숙련도 기준 (자기평가)', 'Proficiency scale (self-assessed)')}</Box>
              {TIER_GUIDE.map(([r, t]) => (
                <Box key={t} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, fontFamily: tokens.mono, fontSize: 12 }}>
                  <span>{r}</span>
                  <span>{t}</span>
                </Box>
              ))}
            </Box>
          }
        >
          <Box tabIndex={0} sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, px: 1.25, py: 0.6, borderRadius: 1.5, bgcolor: tokens.sageSoft, color: tokens.sageInk, fontSize: 13, fontWeight: 600, cursor: 'help' }}>
            <InfoOutlinedIcon sx={{ fontSize: 16 }} />
            {tr('숙련도는 공인 평가가 아닌 자기평가 지표예요', 'Proficiency is self-assessed, not certified')}
          </Box>
        </Tooltip>
        {editMode && (
          <Box sx={{ ml: 'auto', display: 'flex', gap: 1 }}>
            <Button size="small" variant="outlined" startIcon={<SettingsOutlinedIcon />} onClick={() => setManagerOpen(true)}>
              스킬 관리
            </Button>
            <Button size="small" variant="contained" startIcon={<AddRoundedIcon />} onClick={() => setFormId('new')}>
              스킬 추가
            </Button>
          </Box>
        )}
      </Box>

      {/* 탐색 도구 */}
      <Box sx={{ display: 'grid', gap: 1.5, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField
            size="small"
            placeholder={tr('기술명·활용 분야 검색', 'Search skills or applications')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            slotProps={{
              input: { startAdornment: <InputAdornment position="start"><SearchRoundedIcon fontSize="small" /></InputAdornment> },
              htmlInput: { 'aria-label': tr('스킬 검색', 'Search skills') },
            }}
            sx={{ flex: 1, minWidth: 200, '& .MuiOutlinedInput-root': { bgcolor: tokens.surface } }}
          />
          {tablet && view !== 'network' && (
            <Button size="small" variant="outlined" startIcon={<TuneRoundedIcon />} onClick={() => setFiltersOpen((v) => !v)} aria-expanded={filtersOpen}>
              {tr('필터', 'Filters')}{activeFilters ? ` ${activeFilters}` : ''}
            </Button>
          )}
          <ToggleButtonGroup
            size="small"
            exclusive
            value={view}
            onChange={(_, v: View | null) => v && setView(v)}
            aria-label={tr('보기 방식', 'View')}
            sx={{ '& .MuiToggleButton-root': { px: 1.25, gap: 0.5, textTransform: 'none', fontWeight: 600 }, '& .Mui-selected': { bgcolor: `${tokens.navy} !important`, color: `${tokens.bg} !important` } }}
          >
            <ToggleButton value="card" aria-label={tr('카드형', 'Cards')}>
              <GridViewRoundedIcon fontSize="small" />
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{tr('카드', 'Cards')}</Box>
            </ToggleButton>
            <ToggleButton value="list" aria-label={tr('목록형', 'List')}>
              <ViewListRoundedIcon fontSize="small" />
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{tr('목록', 'List')}</Box>
            </ToggleButton>
            <ToggleButton value="network" aria-label={tr('네트워크형', 'Network')}>
              <HubOutlinedIcon fontSize="small" />
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{tr('네트워크', 'Network')}</Box>
            </ToggleButton>
            <ToggleButton value="matrix" aria-label={tr('매트릭스', 'Matrix')}>
              <TableChartOutlinedIcon fontSize="small" />
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{tr('매트릭스', 'Matrix')}</Box>
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>

        {view !== 'network' && (
          <Box role="group" aria-label={tr('카테고리', 'Categories')} sx={{ display: 'flex', gap: 0.75, overflowX: 'auto', pb: 0.5, mx: { xs: -2, sm: 0 }, px: { xs: 2, sm: 0 }, scrollbarWidth: 'thin' }}>
            {[{ id: 'all', ko: tr('전체', 'All'), color: tokens.navy }, ...usedCategories].map((c) => {
              const on = category === c.id
              const n = c.id === 'all' ? core.length : core.filter((s) => s.category === c.id).length
              return (
                <Chip
                  key={c.id}
                  onClick={() => setCategory(c.id)}
                  aria-pressed={on}
                  label={
                    <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
                      {c.id !== 'all' && <Box component="span" sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: c.color }} />}
                      {c.ko}
                      <Box component="span" className="mono" sx={{ fontSize: 11, opacity: 0.65 }}>
                        {n}
                      </Box>
                    </Box>
                  }
                  sx={{ flexShrink: 0, fontWeight: 600, bgcolor: on ? tokens.navy : tokens.surface, color: on ? tokens.bg : tokens.navy, border: `1px solid ${on ? tokens.navy : tokens.line}`, '&:hover': { bgcolor: on ? tokens.indigoInk : tokens.surfaceSunken } }}
                />
              )
            })}
          </Box>
        )}

        {view !== 'network' && (tablet ? <Collapse in={filtersOpen}>{extraFilters}</Collapse> : extraFilters)}
      </Box>

      {view !== 'network' && (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }} aria-live="polite">
          <Typography className="mono" sx={{ fontSize: 12.5, color: tokens.muted }}>
            {filtered.length} / {core.length} skills
          </Typography>
          {(query || category !== 'all' || activeFilters > 0 || sort !== 'featured') && (
            <Button size="small" color="inherit" onClick={reset}>
              {tr('조건 초기화', 'Clear filters')}
            </Button>
          )}
        </Box>
      )}

      <AnimatePresence mode="wait">
        <motion.div key={view} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
          {view === 'card' && (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0,1fr))', lg: 'repeat(3, minmax(0,1fr))' }, gap: 2 }}>
              {visible.map((s) => (
                <SkillCard
                  key={s.id}
                  skill={s}
                  category={categoryOf(s, data.skillCategories)}
                  projects={projects.filter((p) => s.relatedProjects.includes(p.id))}
                  display={display}
                  onOpen={() => setOpenSkill(s.id)}
                  onOpenProject={onOpenProject}
                />
              ))}
            </Box>
          )}
          {view === 'list' && (
            <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, borderTop: `1px solid ${tokens.line}` }}>
              {visible.map((s) => (
                <SkillCard
                  key={s.id}
                  variant="row"
                  skill={s}
                  category={categoryOf(s, data.skillCategories)}
                  projects={projects.filter((p) => s.relatedProjects.includes(p.id))}
                  display={display}
                  onOpen={() => setOpenSkill(s.id)}
                  onOpenProject={onOpenProject}
                />
              ))}
            </Box>
          )}
          {view === 'network' && (
            <SkillNetwork network={data.skillSettings.network} skills={data.skills} categories={data.skillCategories} projects={projects} onOpenSkill={setOpenSkill} onOpenProject={onOpenProject} />
          )}
          {view === 'matrix' && <SkillMatrix skills={filtered} projects={projects} categories={data.skillCategories} onOpenSkill={setOpenSkill} onOpenProject={onOpenProject} />}

          {(view === 'card' || view === 'list') && filtered.length === 0 && (
            <Typography sx={{ color: tokens.muted, py: 6, textAlign: 'center' }}>{tr('조건에 맞는 기술이 없어요.', 'No skills match these filters.')}</Typography>
          )}
          {(view === 'card' || view === 'list') && filtered.length > limit && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
              <Button variant="outlined" onClick={() => setLimit((n) => n + PAGE * 2)}>
                {tr('더 보기', 'Show more')} <Box component="span" className="mono" sx={{ ml: 0.75, color: tokens.muted }}>+{filtered.length - limit}</Box>
              </Button>
            </Box>
          )}
        </motion.div>
      </AnimatePresence>

      {/* 연구 관심 분야 — 숙련도·성과 없이 태그로만 */}
      {interests.length > 0 && (
        <Box component="section" aria-labelledby="research-interests-title" sx={{ mt: { xs: 7, md: 9 }, pt: 4, borderTop: `1px solid ${tokens.line}` }}>
          <Typography className="mono" sx={{ fontSize: 11.5, letterSpacing: '0.08em', textTransform: 'uppercase', color: tokens.muted }}>
            Research Interests
          </Typography>
          <Typography id="research-interests-title" component="h4" sx={{ fontSize: { xs: 21, md: 24 }, fontWeight: 700, letterSpacing: '-0.025em', mt: 0.75 }}>
            {tr('앞으로 연구하고 싶은 분야', 'What I want to research next')}
          </Typography>
          <Typography sx={{ fontSize: 14.5, color: tokens.muted, mt: 0.75, maxWidth: 640 }}>
            {tr('현재 숙련도와 별개인 관심 분야입니다. 검증되지 않은 수준이나 연구 성과는 표시하지 않습니다.', 'These are interests, separate from current proficiency. No unverified levels or research results are shown.')}
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2.5 }}>
            {interests.map((s) => (
              <Box
                key={s.id}
                component="button"
                type="button"
                onClick={() => setOpenSkill(s.id)}
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 1,
                  pl: 0.75,
                  pr: 1.5,
                  py: 0.6,
                  borderRadius: 999,
                  border: `1px dashed ${tokens.lineStrong}`,
                  bgcolor: 'transparent',
                  font: 'inherit',
                  fontSize: 14,
                  fontWeight: 600,
                  color: tokens.ink,
                  cursor: 'pointer',
                  transition: 'border-color .2s, background-color .2s',
                  '&:hover': { borderColor: tokens.ink, bgcolor: tokens.surface },
                }}
              >
                <SkillIcon icon={s.icon} name={s.name} color={categoryOf(s, data.skillCategories).color} size={24} />
                {s.name}
                <Box component="span" className="mono" sx={{ fontSize: 10.5, color: tokens.muted, border: `1px solid ${tokens.line}`, borderRadius: 1, px: 0.5 }}>
                  Research Interest
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      )}

      <SkillDialog
        skill={current}
        data={data}
        onClose={closeSkill}
        onOpenProject={(id) => {
          closeSkill()
          onOpenProject(id)
        }}
        onOpenSkill={setOpenSkill}
        onEdit={editMode ? (id) => setFormId(id) : undefined}
        onDelete={editMode ? (id) => setDeleting(data.skills.find((s) => s.id === id) ?? null) : undefined}
      />

      {editMode && (
        <>
          <SkillManager open={managerOpen} onClose={() => setManagerOpen(false)} onEditSkill={setFormId} onDeleteSkill={(id) => setDeleting(data.skills.find((s) => s.id === id) ?? null)} />
          <SkillForm skillId={formId} onClose={() => setFormId(null)} />
          <Dialog open={!!deleting} onClose={() => setDeleting(null)} maxWidth="xs">
            <DialogTitle>스킬 삭제</DialogTitle>
            <DialogContent>
              <DialogContentText>
                ‘{deleting?.name}’을(를) 지울까요? 홈 화면, 종합 역량 연결, 네트워크에서도 함께 빠져요. 저장하기 전까지는 ‘변경 취소’로 되돌릴 수 있어요.
              </DialogContentText>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
              <Button color="inherit" onClick={() => setDeleting(null)}>
                아니요
              </Button>
              <Button
                variant="contained"
                onClick={() => {
                  if (!deleting) return
                  update((d) => removeSkill(d, deleting.id))
                  if (openSkill === deleting.id) closeSkill()
                  setDeleting(null)
                }}
              >
                삭제
              </Button>
            </DialogActions>
          </Dialog>
        </>
      )}
    </Box>
  )
}
