import { tr } from '../../i18n'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import NorthEastRoundedIcon from '@mui/icons-material/NorthEastRounded'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { memo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import type { Skill, SkillCategory } from '../../data/types'
import type { CompetencyView } from '../../lib/portfolio'
import { categoryOf, levelTier } from '../../lib/skills'
import { tokens } from '../../theme'
import SkillIcon from '../skills/SkillIcon'

const skillHref = (id: string) => `/about?section=skills&skill=${encodeURIComponent(id)}`

function onSpot(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse') return
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`)
}

/** 대표 스킬 — 아이콘·이름·분야 중심. 세부 숙련도와 적용 사례는 About Me 에서 */
function SkillTile({ skill, category }: { skill: Skill; category: SkillCategory }) {
  const tier = levelTier(skill.level)
  return (
    <ButtonBase
      component={RouterLink}
      to={skillHref(skill.id)}
      aria-label={tr(`${skill.name} 상세 보기`, `View ${skill.name} details`)}
      data-cursor={tr('상세', 'View')}
      sx={{
        width: '100%',
        justifyContent: 'flex-start',
        gap: 1.5,
        p: 1.25,
        pr: 2,
        borderRadius: '10px',
        border: `1px solid ${tokens.line}`,
        bgcolor: tokens.surface,
        textAlign: 'left',
        transition: 'border-color .2s, transform .2s, box-shadow .2s',
        '&:hover': { borderColor: tokens.navy, transform: 'translateY(-2px)', boxShadow: '0 8px 20px -14px rgba(15,26,58,0.45)' },
        '&.Mui-focusVisible': { outline: `2px solid ${tokens.navy}`, outlineOffset: 2 },
      }}
    >
      <SkillIcon icon={skill.icon} name={skill.name} color={category.color} size={36} />
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: 14.5, fontWeight: 700, lineHeight: 1.3, color: tokens.navy }} noWrap>
          {skill.name}
        </Typography>
        <Typography sx={{ fontSize: 12, color: tokens.muted }} noWrap>
          {category.ko}
          {tier !== 'Not Evaluated' && ` · ${tier}`}
          {skill.relatedSkills?.length ? tr(' · 종합 역량', ' · Composite') : ''}
        </Typography>
      </Box>
    </ButtonBase>
  )
}

/* ───────────── 고른 역량의 스킬 네트워크 (가운데 역량 + 둘레 스킬) ───────────── */

const NET = 320
const MAX_NODES = 12

function CompetencyNetwork({ competency, categories, reduce }: { competency: CompetencyView; categories: SkillCategory[]; reduce: boolean }) {
  const navigate = useNavigate()
  const [hover, setHover] = useState<string | null>(null)
  const nodes = competency.skills.slice(0, MAX_NODES)
  const c = NET / 2
  const R = NET / 2 - 34
  const pos = nodes.map((s, i) => {
    const a = (i / nodes.length) * Math.PI * 2 - Math.PI / 2
    // 두 겹 궤도 — 노드가 많을 때 겹치지 않게
    const r = nodes.length > 7 && i % 2 ? R * 0.68 : R
    return { s, x: c + Math.cos(a) * r, y: c + Math.sin(a) * r }
  })
  const hovered = pos.find((p) => p.s.id === hover)

  return (
    <Box sx={{ position: 'relative', width: '100%', maxWidth: { xs: NET, md: 250, lg: 270 }, mx: 'auto', aspectRatio: '1' }}>
      <svg viewBox={`0 0 ${NET} ${NET}`} width="100%" height="100%" role="group" aria-label={tr(`${competency.title} 세부 기술 네트워크`, `${competency.title} skill network`)}>
        <circle cx={c} cy={c} r={R} fill="none" stroke="rgba(255,255,255,0.10)" strokeDasharray="2 5" />
        {nodes.length > 7 && <circle cx={c} cy={c} r={R * 0.68} fill="none" stroke="rgba(255,255,255,0.07)" strokeDasharray="2 5" />}
        {pos.map((p, i) => (
          <motion.line
            key={`l-${p.s.id}`}
            x1={c}
            y1={c}
            x2={p.x}
            y2={p.y}
            stroke={hover === p.s.id ? tokens.accent : 'rgba(255,255,255,0.28)'}
            strokeWidth={hover === p.s.id ? 1.6 : 1}
            initial={reduce ? false : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.05 + i * 0.035, ease: tokens.ease }}
          />
        ))}
        {pos.map((p, i) => {
          const color = categoryOf(p.s, categories).color
          const on = hover === p.s.id
          return (
            <motion.g
              key={p.s.id}
              initial={reduce ? false : { opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.15 + i * 0.035, ease: tokens.ease }}
              style={{ transformOrigin: `${p.x}px ${p.y}px`, cursor: 'pointer', outline: 'none' }}
              tabIndex={0}
              role="link"
              aria-label={tr(`${p.s.name} 상세 보기`, `View ${p.s.name} details`)}
              data-cursor={tr('상세', 'View')}
              onPointerEnter={() => setHover(p.s.id)}
              onPointerLeave={() => setHover(null)}
              onFocus={() => setHover(p.s.id)}
              onBlur={() => setHover(null)}
              onClick={() => navigate(skillHref(p.s.id))}
              onKeyDown={(e: KeyboardEvent) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), navigate(skillHref(p.s.id)))}
            >
              {/* 어두운 분야색도 네이비 위에서 보이도록 흰 테두리 */}
              <circle cx={p.x} cy={p.y} r={on ? 11 : 8} fill={color} stroke="#fff" strokeOpacity={on ? 1 : 0.85} strokeWidth={on ? 2.5 : 1.5} style={{ transition: 'r .2s' }} />
            </motion.g>
          )
        })}
        <circle cx={c} cy={c} r={30} fill={tokens.indigo} />
        <circle cx={c} cy={c} r={38} fill="none" stroke={tokens.indigo} strokeOpacity={0.35} />
        <text x={c} y={c + 5} textAnchor="middle" fill="#fff" fontFamily={tokens.mono} fontSize={14} fontWeight={600}>
          {competency.skills.length}
        </text>
      </svg>
      {/* 고른 스킬 이름표 */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          left: hovered ? `${(hovered.x / NET) * 100}%` : '50%',
          top: hovered ? `${(hovered.y / NET) * 100}%` : '50%',
          transform: 'translate(-50%, calc(-100% - 16px))',
          px: 1.25,
          py: 0.5,
          borderRadius: '6px',
          bgcolor: '#fff',
          color: tokens.navy,
          fontSize: 12.5,
          fontWeight: 700,
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
          opacity: hovered ? 1 : 0,
          transition: 'opacity .15s',
        }}
      >
        {hovered?.s.name}
      </Box>
    </Box>
  )
}

interface Props {
  competencies: CompetencyView[]
  skills: Skill[]
  categories: SkillCategory[]
}

/**
 * Expertise Explorer — 핵심 역량 그룹을 벤토 격자로 보여 주고,
 * 고른 그룹은 네이비 패널에서 설명 + 세부 기술 네트워크로 펼친다. 종합 점수는 두지 않는다.
 */
export default memo(function CompetencyGrid({ competencies, skills, categories }: Props) {
  const [open, setOpen] = useState<string>(competencies[0]?.id ?? '')
  const reduce = !!useReducedMotion()
  const mdUp = useMediaQuery('(min-width:900px)', { noSsr: true })
  const panel = useRef<HTMLDivElement>(null)
  const tiles = useRef<(HTMLButtonElement | null)[]>([])
  const current = competencies.find((c) => c.id === open) ?? competencies[0]

  const pick = (id: string) => {
    setOpen(id)
    // 모바일은 상세가 격자 아래에 있으므로 그쪽으로 데려간다
    if (!mdUp) requestAnimationFrame(() => panel.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }))
  }

  const onKey = (e: KeyboardEvent, i: number) => {
    const n = competencies.length
    const next = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : null
    if (next === null) return
    e.preventDefault()
    const j = (next + n) % n
    setOpen(competencies[j].id)
    tiles.current[j]?.focus()
  }

  if (!current) return null
  // 벤토: 첫 칸과 마지막 칸은 두 칸 너비 (개수가 짝수일 때만 — 홀수면 첫 칸만)
  const wide = (i: number) => i === 0 || (competencies.length % 2 === 0 && i === competencies.length - 1)

  return (
    <Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.25fr) minmax(0, 1fr)' }, gap: { xs: 2, md: 3 }, alignItems: 'start' }}>
        {/* 벤토 격자 */}
        <Box role="tablist" aria-label={tr('핵심 역량', 'Core competencies')} sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: { xs: 1, md: 1.25 } }}>
          {competencies.map((c, i) => {
            const on = c.id === current.id
            return (
              <ButtonBase
                key={c.id}
                ref={(el) => {
                  tiles.current[i] = el
                }}
                role="tab"
                id={`competency-tab-${c.id}`}
                aria-selected={on}
                aria-controls="competency-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => pick(c.id)}
                onKeyDown={(e) => onKey(e, i)}
                onPointerMove={onSpot}
                data-cursor={on ? undefined : tr('보기', 'Explore')}
                sx={{
                  gridColumn: wide(i) ? 'span 2' : 'span 1',
                  position: 'relative',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'stretch',
                  justifyContent: 'space-between',
                  gap: { xs: 2, md: 3 },
                  minHeight: { xs: wide(i) ? 132 : 150, md: wide(i) ? 150 : 172 },
                  p: { xs: 2, md: 2.5 },
                  textAlign: 'left',
                  borderRadius: '14px',
                  border: `1px solid ${on ? tokens.navy : tokens.line}`,
                  bgcolor: on ? tokens.navy : tokens.mist,
                  color: on ? '#fff' : tokens.navy,
                  transition: 'background-color .35s cubic-bezier(.22,1,.36,1), color .25s, border-color .25s, transform .25s',
                  '&:hover': { transform: on ? 'none' : 'translateY(-2px)', borderColor: tokens.navy },
                  '&.Mui-focusVisible': { outline: `2px solid ${tokens.accent}`, outlineOffset: 2 },
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    inset: 0,
                    background: on
                      ? 'radial-gradient(120% 140% at 100% 100%, rgba(91,91,214,0.45), transparent 60%)'
                      : 'radial-gradient(260px circle at var(--x, -999px) var(--y, -999px), rgba(91,91,214,0.10), transparent 70%)',
                    pointerEvents: 'none',
                  },
                }}
              >
                <Box sx={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
                  <SkillIcon icon={c.icon} name={c.title} color={on ? '#FFFFFF' : tokens.indigo} size={40} />
                  <Typography className="mono" sx={{ fontSize: 13, opacity: on ? 0.7 : 0.5 }}>
                    {String(i + 1).padStart(2, '0')}
                  </Typography>
                </Box>
                <Box sx={{ position: 'relative' }}>
                  <Typography component="h3" sx={{ fontSize: { xs: 17, md: wide(i) ? 24 : 19 }, fontWeight: 600, letterSpacing: '-0.03em', lineHeight: 1.25, overflowWrap: 'anywhere' }}>
                    {c.title}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                    <Typography className="mono" sx={{ fontSize: 12, opacity: on ? 0.75 : 0.6 }}>
                      {tr(`기술 ${c.skills.length}`, `${c.skills.length} skills`)}
                    </Typography>
                    {/* 대표 기술 아이콘 몇 개 — 넓은 칸에서만 */}
                    {wide(i) && (
                      <Box aria-hidden sx={{ display: { xs: 'none', sm: 'flex' }, gap: 0.5 }}>
                        {/* 로고 이미지는 잉크색이라 네이비 칸에서는 흰 바탕 위에 */}
                        {c.skills.slice(0, 5).map((s) => (
                          <Box key={s.id} sx={{ borderRadius: '7px', bgcolor: on ? '#fff' : 'transparent', display: 'flex' }}>
                            <SkillIcon icon={s.icon} name={s.name} color={categoryOf(s, categories).color} size={24} />
                          </Box>
                        ))}
                      </Box>
                    )}
                  </Box>
                </Box>
              </ButtonBase>
            )
          })}
        </Box>

        {/* 고른 역량 — 설명 + 스킬 네트워크 */}
        <Box
          ref={panel}
          id="competency-panel"
          role="tabpanel"
          aria-labelledby={`competency-tab-${current.id}`}
          data-theme="dark"
          sx={{
            position: { md: 'sticky' },
            top: { md: 104 },
            scrollMarginTop: 88,
            borderRadius: '16px',
            bgcolor: tokens.navy,
            color: '#fff',
            p: { xs: 2.5, md: 3.5 },
            overflow: 'hidden',
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1.2px)',
            backgroundSize: '20px 20px',
          }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current.id}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: tokens.ease }}
            >
              <Typography className="mono" sx={{ fontSize: 12, opacity: 0.6, letterSpacing: '0.04em' }}>
                EXPERTISE EXPLORER
              </Typography>
              <Typography component="p" sx={{ fontSize: { xs: 22, md: 26 }, fontWeight: 600, letterSpacing: '-0.035em', lineHeight: 1.2, mt: 1 }}>
                {current.title}
              </Typography>
              <Typography sx={{ fontSize: { xs: 15, md: 16 }, lineHeight: 1.65, opacity: 0.86, mt: 1.25 }}>{current.description}</Typography>
              <Box sx={{ mt: 2 }}>
                <CompetencyNetwork competency={current} categories={categories} reduce={reduce} />
              </Box>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1 }}>
                {current.skills.slice(0, 8).map((s) => (
                  <Box
                    key={s.id}
                    component={RouterLink}
                    to={skillHref(s.id)}
                    sx={{ fontSize: 13, fontWeight: 500, px: 1.25, py: 0.5, borderRadius: '6px', color: '#fff', textDecoration: 'none', border: '1px solid rgba(255,255,255,0.24)', transition: 'background-color .2s, color .2s', '&:hover': { bgcolor: '#fff', color: tokens.navy } }}
                  >
                    {s.name}
                  </Box>
                ))}
                {current.skills.length > 8 && (
                  <Typography className="mono" sx={{ fontSize: 12.5, opacity: 0.6, alignSelf: 'center', ml: 0.5 }}>
                    +{current.skills.length - 8}
                  </Typography>
                )}
              </Box>
              <ButtonBase
                component={RouterLink}
                to="/about?section=skills"
                sx={{ mt: 2.5, gap: 1.25, fontSize: 15, fontWeight: 500, color: '#fff', borderRadius: '8px', '&:hover .arrow': { transform: 'rotate(45deg)' } }}
              >
                {tr(`세부 기술 ${current.skills.length}개 모두 보기`, `View all ${current.skills.length} skills`)}
                <Box className="arrow" aria-hidden sx={{ width: 32, height: 32, borderRadius: '50%', bgcolor: '#fff', color: tokens.navy, display: 'grid', placeItems: 'center', transition: 'transform .3s' }}>
                  <NorthEastRoundedIcon sx={{ fontSize: 16 }} />
                </Box>
              </ButtonBase>
            </motion.div>
          </AnimatePresence>
        </Box>
      </Box>

      {skills.length > 0 && (
        <Box sx={{ mt: { xs: 5, md: 7 } }}>
          <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', mb: 1.75 }}>
            <Typography component="h3" sx={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.02em', color: tokens.navy }}>
              {tr('대표 스킬', 'Featured Skills')}
            </Typography>
            <Typography sx={{ fontSize: 12.5, color: tokens.muted }}>{tr('수준 표기는 공인 평가가 아닌 자기평가 · 종합 역량은 점수 없이 표시', 'Levels are self-assessed, not certified · Composite skills are shown without a score')}</Typography>
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }, gap: 1 }}>
            {skills.map((s) => (
              <SkillTile key={s.id} skill={s} category={categoryOf(s, categories)} />
            ))}
          </Box>
        </Box>
      )}
      <Button component={RouterLink} to="/about?section=skills" endIcon={<ArrowForwardRoundedIcon />} sx={{ mt: 3, color: tokens.navy }}>
        {tr('전체 스킬 보기', 'View all skills')}
      </Button>
    </Box>
  )
})
