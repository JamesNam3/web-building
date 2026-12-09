import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Typography from '@mui/material/Typography'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useRef, useState, type KeyboardEvent } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import type { BasicInfo, ProjectItem, Skill } from '../../data/types'
import { tr } from '../../i18n'
import { tokens } from '../../theme'
import Magnetic from '../fx/Magnetic'
import SkillIcon from '../skills/SkillIcon'

/**
 * 진단 → 설계 → 검증 → 구현 — 경영 문제를 AI 시스템으로 옮기는 4단계.
 * 단계를 고르면(마우스·터치·키보드) 그 단계의 근거(자격·경력)와 실제 프로젝트·도구가 보인다.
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

export default function ProcessLine({ info, projects, tech, onOpenProject }: Props) {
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
    <Box sx={{ mt: { xs: 5, md: 6 }, maxWidth: 820, mx: 'auto' }}>
      <Typography component="p" sx={{ fontSize: 12.5, fontWeight: 500, letterSpacing: '0.06em', textTransform: 'uppercase', color: tokens.muted }}>
        {tr('일하는 방식 — 진단에서 구현까지', 'How I work — from diagnosis to a working system')}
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
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.div
            style={{ position: 'absolute', inset: 0, background: tokens.ink, transformOrigin: 'left center' }}
            initial={false}
            animate={{ scaleX: progress }}
            transition={reduce ? { duration: 0 } : { duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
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
                transition={{ duration: 0.5, delay: 0.25 + i * 0.18, ease: [0.22, 1, 0.36, 1] }}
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
                    sx={{ flexDirection: 'column', gap: 1, borderRadius: 2, px: 1, pb: 0.5, '&.Mui-focusVisible .dot': { outline: `2px solid ${tokens.ink}`, outlineOffset: 3 } }}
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
                        bgcolor: on ? tokens.ink : tokens.bg,
                        color: on ? tokens.bg : passed ? tokens.ink : tokens.muted,
                        border: `1.5px solid ${passed ? tokens.ink : tokens.lineStrong}`,
                        transition: 'background-color .3s, color .3s, border-color .3s, transform .3s',
                        transform: on ? 'scale(1.08)' : 'none',
                        position: 'relative',
                      }}
                    >
                      {String(i + 1).padStart(2, '0')}
                      {on && <Box aria-hidden sx={{ position: 'absolute', top: -2, right: -2, width: 9, height: 9, borderRadius: '50%', bgcolor: tokens.accent, border: `2px solid ${tokens.bg}` }} />}
                    </Box>
                    <Typography component="span" sx={{ fontSize: { xs: 14.5, md: 16 }, fontWeight: on ? 700 : 500, color: on ? tokens.ink : tokens.ink2, letterSpacing: '-0.01em' }}>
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
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <Typography sx={{ fontSize: { xs: 15.5, md: 17 }, color: tokens.ink2, lineHeight: 1.65, maxWidth: 640, mx: 'auto' }}>{current.desc}</Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 0.75, mt: 1.75 }}>
              {current.evidence.map((e) => (
                <Box key={e} component="span" sx={{ display: 'inline-flex', alignItems: 'center', minHeight: 34, px: 1.5, borderRadius: 999, bgcolor: tokens.surfaceSunken, fontSize: 13.5, fontWeight: 500, color: tokens.ink }}>
                  {e}
                </Box>
              ))}
              {current.id === 'build' &&
                tech.map((t) => (
                  <Box
                    key={t.id}
                    component={RouterLink}
                    to={`/about?section=skills&skill=${encodeURIComponent(t.id)}`}
                    aria-label={tr(`${t.name} 상세 보기`, `View ${t.name} details`)}
                    sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, minHeight: 34, pl: 0.4, pr: 1.5, borderRadius: 999, border: `1px solid ${tokens.line}`, color: tokens.ink, textDecoration: 'none', fontSize: 13.5, fontWeight: 500, transition: 'border-color .2s, background-color .2s', '&:hover': { borderColor: tokens.ink, bgcolor: tokens.surfaceSunken } }}
                  >
                    <SkillIcon icon={t.icon} name={t.name} color={tokens.ink} size={26} />
                    {t.name}
                  </Box>
                ))}
              {current.projects.map((p) => (
                <ButtonBase
                  key={p.id}
                  onClick={() => onOpenProject(p.id)}
                  aria-label={tr(`${p.title} 자세히 보기`, `View ${p.title} details`)}
                  sx={{ minHeight: 34, px: 1.5, borderRadius: 999, bgcolor: tokens.ink, color: tokens.bg, fontSize: 13.5, fontWeight: 600, gap: 0.5, transition: 'opacity .2s', '&:hover': { opacity: 0.85 } }}
                >
                  {p.title} <Box component="span" aria-hidden sx={{ opacity: 0.7 }}>↗</Box>
                </ButtonBase>
              ))}
            </Box>
          </motion.div>
        </AnimatePresence>
      </Box>
    </Box>
  )
}
