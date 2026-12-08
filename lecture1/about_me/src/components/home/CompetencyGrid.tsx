import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Typography from '@mui/material/Typography'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import { AnimatePresence, motion } from 'motion/react'
import { memo, useState, type PointerEvent } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import type { Skill, SkillCategory } from '../../data/types'
import type { CompetencyView } from '../../lib/portfolio'
import { categoryOf, levelTier } from '../../lib/skills'
import { tokens } from '../../theme'
import Reveal from '../common/Reveal'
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
      aria-label={`${skill.name} 상세 보기`}
      sx={{
        width: '100%',
        justifyContent: 'flex-start',
        gap: 1.5,
        p: 1.5,
        borderRadius: 2,
        border: `1px solid ${tokens.line}`,
        bgcolor: tokens.surface,
        textAlign: 'left',
        transition: 'border-color .2s, transform .2s',
        '&:hover': { borderColor: tokens.lineStrong, transform: 'translateY(-1px)' },
        '&.Mui-focusVisible': { outline: `2px solid ${tokens.ink}`, outlineOffset: 2 },
      }}
    >
      <SkillIcon icon={skill.icon} name={skill.name} color={category.color} size={36} />
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: 14.5, fontWeight: 700, lineHeight: 1.3 }} noWrap>
          {skill.name}
        </Typography>
        <Typography sx={{ fontSize: 12, color: tokens.muted }} noWrap>
          {category.ko}
          {tier !== 'Not Evaluated' && ` · ${tier}`}
          {skill.relatedSkills?.length ? ' · 종합 역량' : ''}
        </Typography>
      </Box>
    </ButtonBase>
  )
}

interface Props {
  competencies: CompetencyView[]
  skills: Skill[]
  categories: SkillCategory[]
}

/** 핵심 역량 그룹 8개 + 대표 스킬. 그룹을 누르면 실제 세부 기술이 펼쳐진다 (종합 점수 없음) */
export default memo(function CompetencyGrid({ competencies, skills, categories }: Props) {
  const [open, setOpen] = useState<string | null>(null)
  const navigate = useNavigate()
  const opened = competencies.find((c) => c.id === open) ?? null
  const colorOf = (c: CompetencyView) => categories.find((x) => x.id === (c.categoryIds[0] ?? c.skills[0]?.category))?.color ?? tokens.ink

  return (
    <Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' }, gap: { xs: 1, sm: 1.5 } }}>
        {competencies.map((c, i) => {
          const on = open === c.id
          const color = colorOf(c)
          return (
            <Reveal key={c.id} delay={Math.min(i * 0.03, 0.2)}>
              <ButtonBase
                onPointerMove={onSpot}
                onClick={() => setOpen(on ? null : c.id)}
                aria-expanded={on}
                aria-controls="competency-detail"
                sx={{
                  position: 'relative',
                  overflow: 'hidden',
                  width: '100%',
                  height: '100%',
                  minHeight: { xs: 150, sm: 172 },
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  justifyContent: 'flex-start',
                  textAlign: 'left',
                  p: { xs: 1.5, sm: 2.25 },
                  borderRadius: 3,
                  bgcolor: on ? tokens.ink : tokens.surface,
                  color: on ? tokens.bg : tokens.ink,
                  border: `1px solid ${on ? tokens.ink : tokens.line}`,
                  transition: 'border-color .2s, transform .25s, background-color .25s',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    inset: 0,
                    background: `radial-gradient(260px circle at var(--x, -999px) var(--y, -999px), ${on ? 'rgba(255,255,255,0.08)' : 'rgba(255,107,53,0.08)'}, transparent 70%)`,
                    pointerEvents: 'none',
                  },
                  '&:hover': { borderColor: on ? tokens.ink : tokens.lineStrong, transform: 'translateY(-2px)' },
                  '&.Mui-focusVisible': { outline: `2px solid ${tokens.accent}`, outlineOffset: 2 },
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                  <SkillIcon icon={c.icon} name={c.title} color={on ? tokens.accent : color} size={40} />
                  <Typography className="mono" sx={{ fontSize: 11.5, opacity: 0.7 }}>
                    {String(i + 1).padStart(2, '0')}
                  </Typography>
                </Box>
                <Typography component="h3" sx={{ fontSize: { xs: 14.5, sm: 16.5 }, fontWeight: 700, overflowWrap: 'anywhere', letterSpacing: '-0.015em', lineHeight: 1.3, mt: 1.75 }}>
                  {c.title}
                </Typography>
                <Typography sx={{ fontSize: { xs: 12.5, sm: 13.5 }, mt: 0.6, color: on ? 'rgba(247,245,240,0.82)' : tokens.ink2, lineHeight: 1.6 }}>{c.description}</Typography>
                <Typography className="mono" sx={{ fontSize: 11.5, mt: 'auto', pt: 1.5, opacity: 0.75 }}>
                  세부 기술 {c.skills.length}개 {on ? '▴' : '▾'}
                </Typography>
              </ButtonBase>
            </Reveal>
          )
        })}
      </Box>

      <AnimatePresence initial={false}>
        {opened && (
          <motion.div id="competency-detail" key={opened.id} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25 }} style={{ overflow: 'hidden' }}>
            <Box sx={{ mt: 1.5, p: { xs: 2, md: 2.5 }, borderRadius: 3, border: `1px solid ${tokens.line}`, bgcolor: tokens.bg }}>
              <Typography sx={{ fontSize: 13, fontWeight: 700, color: tokens.muted }}>{opened.title} · 세부 기술 (숙련도와 적용 사례는 About Me 에서)</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1.25 }}>
                {opened.skills.slice(0, 14).map((s) => (
                  <Button key={s.id} size="small" variant="outlined" onClick={() => navigate(skillHref(s.id))} sx={{ borderColor: tokens.line, color: tokens.ink, fontWeight: 600 }}>
                    {s.name}
                  </Button>
                ))}
                {opened.skills.length > 14 && (
                  <Typography className="mono" sx={{ fontSize: 12.5, color: tokens.muted, alignSelf: 'center' }}>
                    +{opened.skills.length - 14}
                  </Typography>
                )}
              </Box>
            </Box>
          </motion.div>
        )}
      </AnimatePresence>

      {skills.length > 0 && (
        <Box sx={{ mt: { xs: 5, md: 6 } }}>
          <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', mb: 1.75 }}>
            <Typography component="h3" sx={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.02em' }}>
              대표 스킬
            </Typography>
            <Typography sx={{ fontSize: 12.5, color: tokens.muted }}>수준 표기는 공인 평가가 아닌 자기평가 · 종합 역량은 점수 없이 표시</Typography>
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }, gap: 1 }}>
            {skills.map((s) => (
              <SkillTile key={s.id} skill={s} category={categoryOf(s, categories)} />
            ))}
          </Box>
        </Box>
      )}
      <Button component={RouterLink} to="/about?section=skills" endIcon={<ArrowForwardRoundedIcon />} sx={{ mt: 3, color: tokens.ink }}>
        전체 스킬 보기
      </Button>
    </Box>
  )
})
