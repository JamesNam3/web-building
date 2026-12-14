import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { useRef, useState, type KeyboardEvent } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import type { BasicInfo, ProjectItem, Skill } from '../../data/types'
import { tr } from '../../i18n'
import { tokens } from '../../theme'
import Magnetic from '../fx/Magnetic'
import SkillIcon from '../skills/SkillIcon'

/**
 * 진단 → 설계 → 검증 → 구현 — 경영 문제를 AI 시스템으로 옮기는 4단계.
 * 데스크톱: 스크롤하면 화면에 붙은 패널에서 단계가 차례로 바뀐다 (스크롤리텔링).
 * 모바일·동작 줄이기·편집 모드: 단계를 눌러(마우스·터치·키보드) 고르는 탭.
 * 문구는 확인된 사실만, 프로젝트·도구는 About Me 데이터에서 그대로 가져온다.
 */
type StageId = 'diagnose' | 'design' | 'validate' | 'build'

interface Props {
  info: BasicInfo
  /** 공개 프로젝트 전체 */
  projects: ProjectItem[]
  /** 구현 단계에 보일 도구 */
  tech: Skill[]
  onOpenProject: (id: string) => void
  /** 편집 모드 — 스크롤 연출 없이 탭으로 */
  still?: boolean
}

const isBuilt = (p: ProjectItem) => p.domains.includes('software') && p.status !== '연구 중'

function stages(info: BasicInfo, projects: ProjectItem[]) {
  const consultingYears = info.metrics.find((m) => m.id === 'm-consulting')
  const qualification = info.qualifications[0]?.replace(/\s*\(.*\)$/, '')
  return [
    {
      id: 'diagnose' as StageId,
      label: tr('진단', 'Diagnose'),
      desc: tr('업무 흐름과 의사결정 구조부터 들여다보고, AI로 풀 가치가 있는 문제를 정의합니다.', 'I start with how work flows and how decisions get made, then define the problem worth solving with AI.'),
      evidence: [qualification, consultingYears && tr(`${consultingYears.value.replace('+', '')}년 이상 기업 컨설팅`, `${consultingYears.value} years of corporate consulting`)].filter(Boolean) as string[],
      projects: projects.filter((p) => p.domains.includes('consulting')),
    },
    {
      id: 'design' as StageId,
      label: tr('설계', 'Design'),
      desc: tr('AI가 맡을 일과 사람이 결정할 일을 나누고, 근거를 추적할 수 있는 시스템으로 설계합니다.', 'I separate what AI should handle from what people should decide, and design systems whose reasoning can be traced.'),
      evidence: [tr('관리자 승인 기반 AI', 'Human-in-the-loop by design'), tr('평가 근거 추적', 'Traceable evidence')],
      projects: projects.filter(isBuilt),
    },
    {
      id: 'validate' as StageId,
      label: tr('검증', 'Validate'),
      desc: tr('통계모형부터 머신러닝, LLM까지 같은 조건에서 비교해, 쓸 방법을 데이터로 고릅니다.', 'I compare statistical, machine learning and LLM-based methods under the same conditions, and let the data choose.'),
      evidence: [tr('경제학 박사 · 시계열 예측 연구', 'Ph.D. in Economics · time-series forecasting research')],
      projects: projects.filter((p) => p.status === '연구 중'),
    },
    {
      id: 'build' as StageId,
      label: tr('구현', 'Build'),
      desc: tr('설계한 해결책을 실제로 쓰이는 웹 서비스로 직접 개발합니다.', 'I build the solution myself, as a web service people can actually use.'),
      evidence: [],
      projects: projects.filter(isBuilt),
    },
  ]
}

type Stage = ReturnType<typeof stages>[number]

const EYEBROW = () => tr('일하는 방식 — 진단에서 구현까지', 'How I work — from diagnosis to a working system')

/** 단계의 근거·도구·프로젝트 칩 */
function StageChips({ stage, tech, onOpenProject, justify }: { stage: Stage; tech: Skill[]; onOpenProject: (id: string) => void; justify: 'center' | 'flex-start' }) {
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: justify, gap: 0.75, mt: 1.75 }}>
      {stage.evidence.map((e) => (
        <Box key={e} component="span" sx={{ display: 'inline-flex', alignItems: 'center', minHeight: 34, px: 1.5, borderRadius: '8px', bgcolor: tokens.mist, border: `1px solid ${tokens.line}`, fontSize: 13.5, fontWeight: 500, color: tokens.navy }}>
          {e}
        </Box>
      ))}
      {stage.id === 'build' &&
        tech.map((t) => (
          <Box
            key={t.id}
            component={RouterLink}
            to={`/about?section=skills&skill=${encodeURIComponent(t.id)}`}
            aria-label={tr(`${t.name} 상세 보기`, `View ${t.name} details`)}
            sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, minHeight: 34, pl: 0.4, pr: 1.5, borderRadius: '8px', border: `1px solid ${tokens.line}`, color: tokens.navy, textDecoration: 'none', fontSize: 13.5, fontWeight: 500, transition: 'border-color .2s, background-color .2s', '&:hover': { borderColor: tokens.navy, bgcolor: tokens.navySoft } }}
          >
            <SkillIcon icon={t.icon} name={t.name} color={tokens.navy} size={26} />
            {t.name}
          </Box>
        ))}
      {stage.projects.map((p) => (
        <ButtonBase
          key={p.id}
          onClick={() => onOpenProject(p.id)}
          aria-label={tr(`${p.title} 자세히 보기`, `View ${p.title} details`)}
          data-cursor={tr('열기', 'Open')}
          sx={{ minHeight: 34, px: 1.5, borderRadius: '8px', bgcolor: tokens.navy, color: '#fff', fontSize: 13.5, fontWeight: 600, gap: 0.5, transition: 'background-color .2s', '&:hover': { bgcolor: tokens.indigoInk } }}
        >
          {p.title} <Box component="span" aria-hidden sx={{ opacity: 0.7 }}>↗</Box>
        </ButtonBase>
      ))}
    </Box>
  )
}

export default function ProcessLine(props: Props) {
  const reduce = useReducedMotion()
  const mdUp = useMediaQuery('(min-width:900px)', { noSsr: true })
  return mdUp && !reduce && !props.still ? <ProcessScrolly {...props} /> : <ProcessTabs {...props} />
}

/* ───────────────────────── 데스크톱: 스크롤리텔링 ───────────────────────── */

/** 화면에 붙어 있는 높이 = 단계 수 × STEP_VH + 여유 */
const STEP_VH = 55

function ProcessScrolly({ info, projects, tech, onOpenProject }: Props) {
  const list = stages(info, projects)
  const n = list.length
  const outer = useRef<HTMLDivElement>(null)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const [idx, setIdx] = useState(0)
  const { scrollYProgress } = useScroll({ target: outer, offset: ['start start', 'end end'] })
  const fill = useSpring(scrollYProgress, { stiffness: 220, damping: 32, mass: 0.4 })

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const i = Math.min(n - 1, Math.max(0, Math.floor(p * n)))
    setIdx((cur) => (cur === i ? cur : i))
  })

  /** 단계 i 의 한가운데로 스크롤 */
  const scrollToStage = (i: number) => {
    const el = outer.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    const range = el.offsetHeight - window.innerHeight
    window.scrollTo({ top: top + ((i + 0.5) / n) * range, behavior: 'smooth' })
  }

  const onKey = (e: KeyboardEvent, i: number) => {
    const next = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : null
    if (next === null) return
    e.preventDefault()
    const j = Math.min(n - 1, Math.max(0, next))
    scrollToStage(j)
    tabs.current[j]?.focus({ preventScroll: true })
  }

  const current = list[idx]

  return (
    <Box ref={outer} sx={{ position: 'relative', height: `${n * STEP_VH + 45}vh`, mt: 8, textAlign: 'left' }}>
      <Box sx={{ position: 'sticky', top: 80, height: 'calc(100vh - 80px)', display: 'flex', alignItems: 'center' }}>
        <Box
          sx={{
            width: '100%',
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.5fr) minmax(0, 1fr)',
            gap: { md: 6, lg: 10 },
            alignItems: 'center',
            bgcolor: tokens.mist,
            border: `1px solid ${tokens.line}`,
            borderRadius: '16px',
            p: { md: 6, lg: 8 },
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* 왼쪽: 고른 단계 */}
          <Box id="process-panel" role="tabpanel" aria-labelledby={`process-tab-${current.id}`} aria-live="polite" sx={{ minWidth: 0, minHeight: 330 }}>
            <Typography component="p" sx={{ fontSize: 12.5, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: tokens.muted }}>
              {EYEBROW()}
            </Typography>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.32, ease: tokens.ease }}
              >
                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 2.5, mt: 3 }}>
                  <Typography component="span" sx={{ fontFamily: tokens.mono, fontSize: { md: 64, lg: 80 }, fontWeight: 600, lineHeight: 1, color: tokens.indigo, letterSpacing: '-0.04em' }}>
                    {String(idx + 1).padStart(2, '0')}
                  </Typography>
                  <Typography component="h3" sx={{ fontSize: { md: 44, lg: 56 }, fontWeight: 600, letterSpacing: '-0.045em', lineHeight: 1.05, color: tokens.navy }}>
                    {current.label}
                  </Typography>
                </Box>
                <Typography sx={{ fontSize: { md: 18, lg: 19 }, color: tokens.ink2, lineHeight: 1.7, mt: 3, maxWidth: 560 }}>{current.desc}</Typography>
                <StageChips stage={current} tech={tech} onOpenProject={onOpenProject} justify="flex-start" />
              </motion.div>
            </AnimatePresence>
          </Box>

          {/* 오른쪽: 세로 단계 줄 — 선이 스크롤만큼 채워진다 */}
          <Box sx={{ justifySelf: 'end', width: '100%', maxWidth: 320 }}>
            <Box sx={{ position: 'relative' }}>
            <Box aria-hidden sx={{ position: 'absolute', left: 23, top: 23, bottom: 23, width: 2, bgcolor: tokens.line }}>
              <motion.div style={{ position: 'absolute', inset: 0, background: tokens.navy, transformOrigin: 'center top', scaleY: fill }} />
            </Box>
            <Box role="tablist" aria-orientation="vertical" aria-label={tr('일하는 방식 4단계', 'Four steps of how I work')} sx={{ position: 'relative', display: 'grid', gap: 4.5 }}>
              {list.map((s, i) => {
                const on = i === idx
                const passed = i <= idx
                return (
                  <ButtonBase
                    key={s.id}
                    ref={(el) => {
                      tabs.current[i] = el
                    }}
                    role="tab"
                    id={`process-tab-${s.id}`}
                    aria-selected={on}
                    aria-controls="process-panel"
                    tabIndex={on ? 0 : -1}
                    onClick={() => scrollToStage(i)}
                    onKeyDown={(e) => onKey(e, i)}
                    data-cursor={on ? undefined : tr('이동', 'Go')}
                    sx={{ justifyContent: 'flex-start', gap: 2, borderRadius: '10px', pr: 1.5, textAlign: 'left', '&.Mui-focusVisible .dot': { outline: `2px solid ${tokens.navy}`, outlineOffset: 3 } }}
                  >
                    <Box
                      className="dot"
                      sx={{
                        width: 48,
                        height: 48,
                        flexShrink: 0,
                        borderRadius: '50%',
                        display: 'grid',
                        placeItems: 'center',
                        fontFamily: tokens.mono,
                        fontSize: 13,
                        fontWeight: 600,
                        bgcolor: on ? tokens.navy : tokens.bg,
                        color: on ? '#fff' : passed ? tokens.navy : tokens.muted,
                        border: `1.5px solid ${passed ? tokens.navy : tokens.lineStrong}`,
                        transition: 'background-color .3s, color .3s, border-color .3s, transform .3s',
                        transform: on ? 'scale(1.1)' : 'none',
                        position: 'relative',
                      }}
                    >
                      {String(i + 1).padStart(2, '0')}
                      {on && <Box aria-hidden sx={{ position: 'absolute', top: -2, right: -2, width: 10, height: 10, borderRadius: '50%', bgcolor: tokens.accent, border: `2px solid ${tokens.mist}` }} />}
                    </Box>
                    <Typography component="span" sx={{ fontSize: 20, fontWeight: on ? 700 : 500, color: on ? tokens.navy : passed ? tokens.ink2 : tokens.muted, letterSpacing: '-0.02em', transition: 'color .3s' }}>
                      {s.label}
                    </Typography>
                  </ButtonBase>
                )
              })}
            </Box>
            </Box>
            <Typography component="p" aria-hidden sx={{ mt: 4, pl: '64px', fontSize: 12.5, color: tokens.muted, opacity: idx === n - 1 ? 0 : 1, transition: 'opacity .3s' }}>
              {tr('스크롤하면 다음 단계로', 'Scroll for the next step')} ↓
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  )
}

/* ───────────────────────── 모바일·편집 모드: 탭 ───────────────────────── */

function ProcessTabs({ info, projects, tech, onOpenProject }: Props) {
  const reduce = useReducedMotion()
  const list = stages(info, projects)
  const [active, setActive] = useState<StageId>('build')
  const idx = list.findIndex((s) => s.id === active)
  const current = list[idx]
  const tabs = useRef<(HTMLButtonElement | null)[]>([])

  const onKey = (e: KeyboardEvent, i: number) => {
    const next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? list.length - 1 : null
    if (next === null) return
    e.preventDefault()
    const j = (next + list.length) % list.length
    setActive(list[j].id)
    tabs.current[j]?.focus()
  }

  // 단계 사이 선: 0% → 고른 단계까지 진하게
  const progress = list.length > 1 ? idx / (list.length - 1) : 0

  return (
    <Box sx={{ mt: { xs: 5, md: 6 }, maxWidth: 820, mx: 'auto', textAlign: 'center' }}>
      <Typography component="p" sx={{ fontSize: 12.5, fontWeight: 500, letterSpacing: '0.06em', textTransform: 'uppercase', color: tokens.muted }}>
        {EYEBROW()}
      </Typography>

      {/* 단계 줄 */}
      <Box sx={{ position: 'relative', mt: { xs: 2.5, md: 3 } }}>
        {/* 바탕 선 + 진행 선 (노드 중심 높이) */}
        <Box aria-hidden sx={{ position: 'absolute', left: '12.5%', right: '12.5%', top: 22, height: 2 }}>
          <motion.div
            style={{ position: 'absolute', inset: 0, background: tokens.line, transformOrigin: 'left center' }}
            initial={reduce ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.1, ease: tokens.ease }}
          />
          <motion.div
            style={{ position: 'absolute', inset: 0, background: tokens.navy, transformOrigin: 'left center' }}
            initial={false}
            animate={{ scaleX: progress }}
            transition={reduce ? { duration: 0 } : { duration: 0.5, ease: tokens.ease }}
          />
        </Box>

        <Box role="tablist" aria-label={tr('일하는 방식 4단계', 'Four steps of how I work')} sx={{ position: 'relative', display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
          {list.map((s, i) => {
            const on = s.id === active
            const passed = i <= idx
            return (
              <motion.div
                key={s.id}
                initial={reduce ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.25 + i * 0.18, ease: tokens.ease }}
                style={{ display: 'flex', justifyContent: 'center' }}
              >
                <Magnetic strength={0.18}>
                  <ButtonBase
                    ref={(el) => {
                      tabs.current[i] = el
                    }}
                    role="tab"
                    id={`process-tab-${s.id}`}
                    aria-selected={on}
                    aria-controls="process-panel"
                    tabIndex={on ? 0 : -1}
                    onClick={() => setActive(s.id)}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(s.id)}
                    onKeyDown={(e) => onKey(e, i)}
                    sx={{ flexDirection: 'column', gap: 1, borderRadius: '10px', px: 1, pb: 0.5, '&.Mui-focusVisible .dot': { outline: `2px solid ${tokens.navy}`, outlineOffset: 3 } }}
                  >
                    <Box
                      className="dot"
                      sx={{
                        width: 46,
                        height: 46,
                        borderRadius: '50%',
                        display: 'grid',
                        placeItems: 'center',
                        fontFamily: tokens.mono,
                        fontSize: 13,
                        fontWeight: 600,
                        bgcolor: on ? tokens.navy : tokens.bg,
                        color: on ? '#fff' : passed ? tokens.navy : tokens.muted,
                        border: `1.5px solid ${passed ? tokens.navy : tokens.lineStrong}`,
                        transition: 'background-color .3s, color .3s, border-color .3s, transform .3s',
                        transform: on ? 'scale(1.08)' : 'none',
                        position: 'relative',
                      }}
                    >
                      {String(i + 1).padStart(2, '0')}
                      {on && <Box aria-hidden sx={{ position: 'absolute', top: -2, right: -2, width: 9, height: 9, borderRadius: '50%', bgcolor: tokens.accent, border: `2px solid ${tokens.bg}` }} />}
                    </Box>
                    <Typography component="span" sx={{ fontSize: { xs: 14.5, md: 16 }, fontWeight: on ? 700 : 500, color: on ? tokens.navy : tokens.ink2, letterSpacing: '-0.01em' }}>
                      {s.label}
                    </Typography>
                  </ButtonBase>
                </Magnetic>
              </motion.div>
            )
          })}
        </Box>
      </Box>

      {/* 고른 단계의 설명 */}
      <Box id="process-panel" role="tabpanel" aria-labelledby={`process-tab-${active}`} sx={{ mt: { xs: 2.5, md: 3 }, minHeight: { xs: 150, md: 120 } }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: tokens.ease }}
          >
            <Typography sx={{ fontSize: { xs: 15.5, md: 17 }, color: tokens.ink2, lineHeight: 1.65, maxWidth: 640, mx: 'auto' }}>{current.desc}</Typography>
            <StageChips stage={current} tech={tech} onOpenProject={onOpenProject} justify="center" />
          </motion.div>
        </AnimatePresence>
      </Box>
    </Box>
  )
}
