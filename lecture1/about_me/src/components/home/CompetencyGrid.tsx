import { tr } from '../../i18n'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Typography from '@mui/material/Typography'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import NorthEastRoundedIcon from '@mui/icons-material/NorthEastRounded'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { memo, useState, type PointerEvent } from 'react'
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
      sx={{
        width: '100%',
        justifyContent: 'flex-start',
        gap: 1.5,
        p: 1.5,
        borderRadius: 999,
        pr: 2.5,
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
          {skill.relatedSkills?.length ? tr(' · 종합 역량', ' · Composite') : ''}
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

/**
 * 핵심 역량 그룹 8개 — Cuberto 서비스 목록처럼 세로로 쌓인 큰 행.
 * 펼친 행은 검은 카드(설명 + 실제 세부 기술), 접힌 행은 연회색 띠. 종합 점수는 두지 않는다.
 */
export default memo(function CompetencyGrid({ competencies, skills, categories }: Props) {
  const [open, setOpen] = useState<string | null>(competencies[0]?.id ?? null)
  const navigate = useNavigate()
  const reduce = useReducedMotion()

  return (
    <Box>
      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: { xs: 1, md: 1.25 } }}>
        {competencies.map((c, i) => {
          const on = open === c.id
          const panelId = `competency-${c.id}`
          return (
            <Box
              component="li"
              key={c.id}
              data-theme={on ? 'dark' : undefined}
              onPointerMove={onSpot}
              sx={{
                position: 'relative',
                overflow: 'hidden',
                borderRadius: { xs: 4, md: 5 },
                bgcolor: on ? tokens.dark : tokens.surfaceSunken,
                color: on ? '#fff' : tokens.ink,
                transition: 'background-color .45s cubic-bezier(.22,1,.36,1), color .3s',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  inset: 0,
                  background: on
                    ? 'radial-gradient(120% 140% at 100% 100%, rgba(98,92,160,0.55), rgba(40,38,80,0.25) 40%, transparent 65%)'
                    : `radial-gradient(320px circle at var(--x, -999px) var(--y, -999px), rgba(0,0,0,0.05), transparent 70%)`,
                  pointerEvents: 'none',
                },
              }}
            >
              <ButtonBase
                onClick={() => setOpen(on ? null : c.id)}
                aria-expanded={on}
                aria-controls={panelId}
                sx={{
                  position: 'relative',
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 2,
                  textAlign: 'left',
                  px: { xs: 2.5, md: 6 },
                  py: { xs: 2.75, md: on ? 4.5 : 4 },
                  transition: 'padding .35s',
                  '&.Mui-focusVisible': { outline: `2px solid ${tokens.accent}`, outlineOffset: -4, borderRadius: 'inherit' },
                }}
              >
                <Typography component="h3" sx={{ fontSize: { xs: 22, sm: 28, md: 38 }, fontWeight: 500, letterSpacing: '-0.035em', lineHeight: 1.15, overflowWrap: 'anywhere' }}>
                  {c.title}
                </Typography>
                <Typography className="mono" sx={{ fontSize: { xs: 16, md: 22 }, opacity: 0.45, flexShrink: 0 }}>
                  {String(i + 1).padStart(2, '0')}
                </Typography>
              </ButtonBase>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.div
                    id={panelId}
                    key="panel"
                    initial={reduce ? false : { height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={reduce ? undefined : { height: 0, opacity: 0 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    style={{ overflow: 'hidden', position: 'relative' }}
                  >
                    <Box sx={{ px: { xs: 2.5, md: 6 }, pb: { xs: 3, md: 5 }, display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.1fr) minmax(0, 1fr)' }, gap: { xs: 2.5, md: 6 } }}>
                      <Box>
                        <Typography sx={{ fontSize: { xs: 16, md: 19 }, lineHeight: 1.65, opacity: 0.92, maxWidth: 560 }}>{c.description}</Typography>
                        <ButtonBase
                          onClick={() => navigate(`/about?section=skills`)}
                          sx={{ mt: 3, gap: 1.5, fontSize: 17, fontWeight: 500, color: '#fff', borderRadius: 999, '&:hover .arrow': { transform: 'rotate(45deg)' } }}
                        >
                          {tr(`세부 기술 ${c.skills.length}개 보기`, `View ${c.skills.length} skills`)}
                          <Box className="arrow" aria-hidden sx={{ width: 36, height: 36, borderRadius: '50%', bgcolor: '#fff', color: tokens.ink, display: 'grid', placeItems: 'center', transition: 'transform .3s' }}>
                            <NorthEastRoundedIcon sx={{ fontSize: 18 }} />
                          </Box>
                        </ButtonBase>
                      </Box>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, alignContent: 'flex-start' }}>
                        {c.skills.slice(0, 14).map((s) => (
                          <Box
                            key={s.id}
                            component={RouterLink}
                            to={skillHref(s.id)}
                            sx={{ fontSize: 14, fontWeight: 500, px: 1.75, py: 0.75, borderRadius: 999, color: '#fff', textDecoration: 'none', border: '1px solid rgba(255,255,255,0.26)', transition: 'background-color .2s, color .2s', '&:hover': { bgcolor: '#fff', color: tokens.ink } }}
                          >
                            {s.name}
                          </Box>
                        ))}
                        {c.skills.length > 14 && (
                          <Typography className="mono" sx={{ fontSize: 13, opacity: 0.6, alignSelf: 'center', ml: 0.5 }}>
                            +{c.skills.length - 14}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </motion.div>
                )}
              </AnimatePresence>
            </Box>
          )
        })}
      </Box>

      {skills.length > 0 && (
        <Box sx={{ mt: { xs: 5, md: 6 } }}>
          <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', mb: 1.75 }}>
            <Typography component="h3" sx={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.02em' }}>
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
      <Button component={RouterLink} to="/about?section=skills" endIcon={<ArrowForwardRoundedIcon />} sx={{ mt: 3, color: tokens.ink }}>
        {tr('전체 스킬 보기', 'View all skills')}
      </Button>
    </Box>
  )
})
