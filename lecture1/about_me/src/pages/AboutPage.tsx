import { tr } from '../i18n'
import Accordion from '@mui/material/Accordion'
import AccordionDetails from '@mui/material/AccordionDetails'
import AccordionSummary from '@mui/material/AccordionSummary'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Container from '@mui/material/Container'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded'
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import DomainNetwork from '../components/about/DomainNetwork'
import ProfileHero from '../components/about/ProfileHero'
import Reveal from '../components/common/Reveal'
import SectionHeader from '../components/common/SectionHeader'
import { newId } from '../components/edit/fields'
import SectionEditor from '../components/edit/SectionEditor'
import { ProjectDialog } from '../components/sections/Projects'
import SectionBody, { allProjects } from '../components/sections/SectionBody'
import { useAboutMe } from '../context/AboutMeContext'
import type { Section } from '../data/types'
import { tokens } from '../theme'

/** 편집 모드에서 섹션 머리에 붙는 도구 — 편집, 순서, 홈 노출, 삭제 */
function SectionTools({ section, index, count, onEdit, onDelete }: { section: Section; index: number; count: number; onEdit: () => void; onDelete: () => void }) {
  const { update } = useAboutMe()
  const move = (dir: -1 | 1) =>
    update((d) => {
      const next = [...d.sections]
      const j = index + dir
      ;[next[index], next[j]] = [next[j], next[index]]
      return { ...d, sections: next }
    })
  const toggleHome = () => update((d) => ({ ...d, sections: d.sections.map((s) => (s.id === section.id ? { ...s, showInHome: !s.showInHome } : s)) }))

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap' }}>
      <Tooltip title={section.showInHome ? '홈 화면에 보이는 중 — 눌러서 숨기기' : '홈 화면에 숨김 — 눌러서 보이기'}>
        <Chip
          icon={<HomeOutlinedIcon />}
          label={section.showInHome ? '홈 노출' : '홈 숨김'}
          size="small"
          onClick={toggleHome}
          sx={{ bgcolor: section.showInHome ? tokens.sageSoft : tokens.surfaceSunken, color: section.showInHome ? tokens.sageInk : tokens.muted, fontWeight: 700 }}
        />
      </Tooltip>
      <Tooltip title="앞으로">
        <span>
          <IconButton size="small" aria-label="섹션을 앞으로" disabled={index === 0} onClick={() => move(-1)}>
            <ArrowBackRoundedIcon fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title="뒤로">
        <span>
          <IconButton size="small" aria-label="섹션을 뒤로" disabled={index === count - 1} onClick={() => move(1)}>
            <ArrowForwardRoundedIcon fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title="섹션 삭제">
        <IconButton size="small" aria-label="섹션 삭제" onClick={onDelete}>
          <DeleteOutlineRoundedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Button size="small" variant="outlined" startIcon={<EditOutlinedIcon />} onClick={onEdit}>
        편집
      </Button>
    </Box>
  )
}

export default function AboutPage() {
  const { data, editMode, update } = useAboutMe()
  const sections = data.sections
  const desktop = useMediaQuery('(min-width:900px)')
  const [params, setParams] = useSearchParams()
  // ?skill=<id> 만 있어도 스킬 섹션을 연다
  const kindFallback = params.get('skill') ? 'skills' : params.get('project') ? 'projects' : null
  const requested = params.get('section') ?? (kindFallback ? (sections.find((s) => s.kind === kindFallback)?.id ?? null) : null)
  const [active, setActive] = useState<string>(() => (requested && sections.some((s) => s.id === requested) ? requested : (sections[0]?.id ?? '')))
  const [expanded, setExpanded] = useState<string | false>(requested ?? false)
  const [projectId, setProjectId] = useState<string | null>(() => params.get('project'))
  const projectParam = params.get('project')
  useEffect(() => {
    if (projectParam) setProjectId(projectParam)
  }, [projectParam])
  const highlight = params.get('item')
  const focus = params.get('focus')
  const [editing, setEditing] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<Section | null>(null)
  const sectionsRef = useRef<HTMLDivElement>(null)

  // 홈 화면의 "자세히" 링크(?section=id)로 들어오면 해당 섹션을 열고 그 위치로 이동
  useEffect(() => {
    if (!requested || !sections.some((s) => s.id === requested)) return
    setActive(requested)
    setExpanded(requested)
    // 원칙 하나(item) 또는 연구 관심 분야(focus=research)를 가리키면 그 위치까지 이동 (지연 로딩을 기다리며 재시도)
    const innerId = highlight ? `principle-${highlight}` : focus === 'research' ? 'research-interests-title' : null
    let tries = 0
    let t = window.setTimeout(function scroll() {
      const inner = innerId ? document.getElementById(innerId) : null
      if (innerId && !inner && tries++ < 20) {
        t = window.setTimeout(scroll, 150)
        return
      }
      const target = inner ?? (desktop ? sectionsRef.current : document.getElementById(`acc-${requested}`))
      target?.scrollIntoView({ behavior: 'smooth', block: inner ? 'center' : 'start' })
    }, 120)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requested, highlight, focus])

  // Home 네트워크의 "About Me에서 자세히"(?focus=domains) → 전문 영역 네트워크 위치로
  useEffect(() => {
    if (focus !== 'domains') return
    const t = window.setTimeout(() => document.getElementById('domains-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120)
    return () => window.clearTimeout(t)
  }, [focus])

  const current = sections.find((s) => s.id === active) ?? sections[0]
  const project = allProjects(data, editMode).find((p) => p.id === projectId) ?? null

  const select = (id: string) => {
    setActive(id)
    const next = new URLSearchParams(params)
    next.set('section', id)
    next.delete('item')
    next.delete('focus')
    setParams(next, { replace: true })
  }

  const addSection = () => {
    const id = newId('s')
    update((d) => ({
      ...d,
      sections: [...d.sections, { id, kind: 'text', title: tr('새 섹션', 'New Section'), heading: 'New Section', content: '', showInHome: false }],
    }))
    setActive(id)
    setExpanded(id)
    setEditing(id)
  }

  const confirmDelete = () => {
    if (!deleting) return
    const id = deleting.id
    update((d) => ({ ...d, sections: d.sections.filter((s) => s.id !== id) }))
    if (active === id) setActive(sections.find((s) => s.id !== id)?.id ?? '')
    setDeleting(null)
  }

  const tools = (s: Section, i: number) =>
    editMode ? <SectionTools section={s} index={i} count={sections.length} onEdit={() => setEditing(s.id)} onDelete={() => setDeleting(s)} /> : undefined

  return (
    <>
      <Container maxWidth="lg" sx={{ pt: { xs: 5, md: 9 } }}>
        <ProfileHero />
      </Container>

      <Container maxWidth="lg" component="section" aria-labelledby="domains-title" sx={{ mt: { xs: 10, md: 14 } }}>
        <Reveal>
          <Box id="domains-title" component="div">
            <SectionHeader eyebrow="Connected Domains" title={tr('경영에서 인공지능까지, 하나로 이어진 영역', 'From business to AI, one connected path')} subtitle={tr('영역을 선택하면 관련 학력·경력·연구 분야를 볼 수 있습니다.', 'Select an area to see the related education, experience and research.')} />
          </Box>
        </Reveal>
        <Reveal delay={0.05}>
          <DomainNetwork domains={data.domains} links={data.domainLinks} />
        </Reveal>
      </Container>

      <Box ref={sectionsRef} sx={{ mt: { xs: 10, md: 14 }, scrollMarginTop: 64 }}>
        {desktop ? (
          <>
            <Box sx={{ position: 'sticky', top: 64, zIndex: 10, bgcolor: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(10px)', borderBottom: `1px solid ${tokens.line}` }}>
              <Container maxWidth="lg" sx={{ display: 'flex', alignItems: 'center' }}>
                <Tabs
                  value={current?.id ?? false}
                  onChange={(_, v: string) => select(v)}
                  variant="scrollable"
                  scrollButtons="auto"
                  aria-label="About Me 섹션"
                  sx={{ flex: 1, minWidth: 0 }}
                >
                  {sections.map((s, i) => (
                    <Tab
                      key={s.id}
                      value={s.id}
                      id={`tab-${s.id}`}
                      aria-controls={`panel-${s.id}`}
                      label={
                        <Box component="span" sx={{ display: 'inline-flex', alignItems: 'baseline', gap: 0.75 }}>
                          <Box component="span" className="mono" sx={{ fontSize: 11.5, color: tokens.muted, fontWeight: 500 }}>
                            {String(i + 1).padStart(2, '0')}
                          </Box>
                          {s.title}
                        </Box>
                      }
                    />
                  ))}
                </Tabs>
                {editMode && (
                  <Button size="small" startIcon={<AddRoundedIcon />} onClick={addSection} sx={{ flexShrink: 0, ml: 1 }}>
                    섹션 추가
                  </Button>
                )}
              </Container>
            </Box>
            <Container maxWidth="lg" sx={{ pt: 7, minHeight: 480 }}>
              <AnimatePresence mode="wait">
                {current && (
                  <motion.div
                    key={current.id}
                    role="tabpanel"
                    id={`panel-${current.id}`}
                    aria-labelledby={`tab-${current.id}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <SectionHeader
                      index={sections.indexOf(current) + 1}
                      eyebrow={current.heading}
                      title={current.title}
                      action={tools(current, sections.indexOf(current))}
                    />
                    <SectionBody section={current} data={data} onOpenProject={setProjectId} highlight={highlight} />
                  </motion.div>
                )}
              </AnimatePresence>
            </Container>
          </>
        ) : (
          <Container maxWidth="lg">
            <Typography component="h2" className="mono" sx={{ fontSize: 12.5, letterSpacing: '0.08em', textTransform: 'uppercase', color: tokens.muted, mb: 2 }}>
              More About Me · {sections.length}
            </Typography>
            {sections.map((s, i) => (
              <Accordion
                key={s.id}
                id={`acc-${s.id}`}
                expanded={expanded === s.id}
                onChange={(_, open) => setExpanded(open ? s.id : false)}
                slotProps={{ transition: { unmountOnExit: true } }}
                sx={{ scrollMarginTop: 72 }}
              >
                <AccordionSummary expandIcon={<ExpandMoreRoundedIcon />} aria-controls={`acc-panel-${s.id}`} id={`acc-head-${s.id}`} sx={{ px: 0, py: 1 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography className="mono" sx={{ fontSize: 11.5, color: tokens.muted }}>
                      {String(i + 1).padStart(2, '0')} — {s.heading}
                    </Typography>
                    <Typography component="h3" sx={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.02em' }}>
                      {s.title}
                    </Typography>
                  </Box>
                </AccordionSummary>
                <AccordionDetails id={`acc-panel-${s.id}`} sx={{ px: 0, pb: 5 }}>
                  {editMode && <Box sx={{ mb: 3 }}>{tools(s, i)}</Box>}
                  <SectionBody section={s} data={data} onOpenProject={setProjectId} highlight={highlight} />
                </AccordionDetails>
              </Accordion>
            ))}
            {editMode && (
              <Button startIcon={<AddRoundedIcon />} onClick={addSection} sx={{ mt: 2 }}>
                섹션 추가
              </Button>
            )}
          </Container>
        )}
      </Box>

      <ProjectDialog
        project={project}
        domains={data.domains}
        onClose={() => {
          setProjectId(null)
          if (params.has('project')) {
            const next = new URLSearchParams(params)
            next.delete('project')
            setParams(next, { replace: true })
          }
        }}
      />
      {editMode && <SectionEditor sectionId={editing} onClose={() => setEditing(null)} />}
      <Dialog open={!!deleting} onClose={() => setDeleting(null)} maxWidth="xs">
        <DialogTitle>섹션 삭제</DialogTitle>
        <DialogContent>
          <DialogContentText>‘{deleting?.title}’ 섹션을 지울까요? 저장하기 전까지는 ‘변경 취소’로 되돌릴 수 있어요.</DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button color="inherit" onClick={() => setDeleting(null)}>
            아니요
          </Button>
          <Button variant="contained" onClick={confirmDelete}>
            삭제
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
