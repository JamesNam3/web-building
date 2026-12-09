import { tr } from '../../i18n'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import StarRoundedIcon from '@mui/icons-material/StarRounded'
import type { PointerEvent } from 'react'
import type { ProjectItem, Skill, SkillCategory, SkillSettings } from '../../data/types'
import { statusLabel } from '../../lib/skills'
import { tokens } from '../../theme'
import LevelMeter from './LevelMeter'
import SkillIcon from './SkillIcon'

interface Props {
  skill: Skill
  category: SkillCategory
  projects: ProjectItem[]
  display: SkillSettings['levelDisplay']
  onOpen: () => void
  onOpenProject?: (id: string) => void
  variant?: 'card' | 'row'
}

/** 포인터를 따라오는 은은한 스포트라이트 (터치에서는 꺼짐) */
function onSpot(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse') return
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`)
}

function ProjectLinks({ projects, onOpenProject, max = 3 }: { projects: ProjectItem[]; onOpenProject?: (id: string) => void; max?: number }) {
  if (!projects.length) return null
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, position: 'relative', zIndex: 1 }}>
      {projects.slice(0, max).map((p) => (
        <ButtonBase
          key={p.id}
          onClick={(e) => {
            e.stopPropagation()
            onOpenProject?.(p.id)
          }}
          aria-label={tr(`관련 프로젝트 ${p.title} 보기`, `View related project ${p.title}`)}
          sx={{ px: 0.85, py: 0.3, borderRadius: 1, fontSize: 12, fontWeight: 600, color: tokens.ink2, bgcolor: tokens.surfaceSunken, '&:hover': { bgcolor: tokens.accentSoft, color: tokens.ink } }}
        >
          {p.title}
        </ButtonBase>
      ))}
      {projects.length > max && (
        <Typography component="span" className="mono" sx={{ fontSize: 12, color: tokens.muted, alignSelf: 'center' }}>
          +{projects.length - max}
        </Typography>
      )}
    </Box>
  )
}

export default function SkillCard({ skill, category, projects, display, onOpen, onOpenProject, variant = 'card' }: Props) {
  const featured = skill.featured
  const tip = (
    <Box>
      <Box component="strong" sx={{ display: 'block', mb: 0.25 }}>
        {skill.name}
      </Box>
      {skill.description}
    </Box>
  )

  // 카드 전체를 덮는 버튼 — 안쪽 프로젝트 버튼과 중첩되지 않도록 형제로 둔다
  const cover = (
    <Tooltip title={tip} placement="top" enterDelay={350} disableTouchListener>
      <ButtonBase
        onClick={onOpen}
        aria-label={tr(`${skill.name} 자세히 보기`, `View ${skill.name} details`)}
        sx={{ position: 'absolute', inset: 0, borderRadius: 'inherit', zIndex: 0, '&.Mui-focusVisible': { outline: `2px solid ${tokens.ink}`, outlineOffset: 2 } }}
      />
    </Tooltip>
  )

  if (variant === 'row') {
    return (
      <Box
        component="li"
        sx={{
          position: 'relative',
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0,1fr) 96px', md: 'minmax(0,1.4fr) minmax(0,1fr) 160px minmax(0,1.2fr)' },
          alignItems: 'center',
          gap: { xs: 1.5, md: 2.5 },
          py: 1.5,
          px: 1,
          borderBottom: `1px solid ${tokens.line}`,
          borderRadius: 1,
          '&:hover': { bgcolor: 'rgba(0,0,0,0.03)' },
          '& > *:not(button)': { pointerEvents: 'none' },
          '& button:not(:first-of-type)': { pointerEvents: 'auto' },
        }}
      >
        {cover}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
          <SkillIcon icon={skill.icon} name={skill.name} color={category.color} size={30} />
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 0.5 }} noWrap>
              {skill.name}
              {featured && <StarRoundedIcon aria-label={tr('대표 스킬', 'Featured skill')} sx={{ fontSize: 15, color: tokens.accent }} />}
            </Typography>
            <Typography sx={{ fontSize: 12.5, color: tokens.muted, display: { md: 'none' } }} noWrap>
              {category.ko} · {skill.application}
            </Typography>
          </Box>
        </Box>
        <Typography sx={{ fontSize: 13, color: tokens.ink2, display: { xs: 'none', md: 'block' } }} noWrap>
          {skill.application}
        </Typography>
        <LevelMeter level={skill.level} display={display} compact composite={skill.relatedSkills?.length} />
        <Box sx={{ display: { xs: 'none', md: 'block' }, '& button': { pointerEvents: 'auto' } }}>
          <ProjectLinks projects={projects} onOpenProject={onOpenProject} max={2} />
        </Box>
      </Box>
    )
  }

  return (
    <Box
      component="article"
      onPointerMove={onSpot}
      sx={{
        position: 'relative',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 1.75,
        p: { xs: 2.25, md: 2.5 },
        borderRadius: '12px',
        bgcolor: tokens.surface,
        border: `1px solid ${featured ? tokens.lineStrong : tokens.line}`,
        boxShadow: featured ? `inset 0 2px 0 ${tokens.accent}` : 'none',
        overflow: 'hidden',
        transition: 'transform .25s cubic-bezier(.22,1,.36,1), border-color .2s, box-shadow .25s',
        '&::before': {
          content: '""',
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: 0,
          transition: 'opacity .3s',
          background: `radial-gradient(260px circle at var(--x, 50%) var(--y, 0%), ${category.color}14, transparent 70%)`,
        },
        '@media (hover: hover)': {
          '&:hover': { transform: 'translateY(-3px)', borderColor: tokens.lineStrong, boxShadow: `${featured ? `inset 0 2px 0 ${tokens.accent}, ` : ''}0 10px 28px rgba(0,0,0,0.08)` },
          '&:hover::before': { opacity: 1 },
        },
        '& > *:not(button)': { position: 'relative', pointerEvents: 'none' },
        '& > * button': { pointerEvents: 'auto' },
      }}
    >
      {cover}
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
        <SkillIcon icon={skill.icon} name={skill.name} color={category.color} />
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography component="h4" sx={{ fontSize: 16.5, fontWeight: 700, letterSpacing: '-0.015em', lineHeight: 1.3 }}>
            {skill.name}
          </Typography>
          <Typography sx={{ fontSize: 12, color: tokens.muted, display: 'flex', alignItems: 'center', gap: 0.6, mt: 0.4 }} noWrap>
            <Box component="span" sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: category.color, flexShrink: 0 }} />
            {category.ko}
          </Typography>
        </Box>
        {featured ? (
          <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.25, px: 0.75, py: 0.25, borderRadius: 1, bgcolor: tokens.accentSoft, fontSize: 11.5, fontWeight: 700, color: tokens.ink, flexShrink: 0 }}>
            <StarRoundedIcon sx={{ fontSize: 13, color: tokens.accent }} />
            {tr('대표', 'Featured')}
          </Box>
        ) : (
          skill.status !== 'professional' && (
            <Typography component="span" sx={{ fontSize: 11.5, fontWeight: 600, color: tokens.muted, border: `1px solid ${tokens.line}`, px: 0.75, borderRadius: 1, flexShrink: 0 }}>
              {statusLabel(skill.status)}
            </Typography>
          )
        )}
      </Box>
      <LevelMeter level={skill.level} display={display} composite={skill.relatedSkills?.length} />
      <Typography sx={{ fontSize: 14, color: tokens.ink2, lineHeight: 1.6 }}>{skill.application}</Typography>
      <Box sx={{ mt: 'auto' }}>
        <ProjectLinks projects={projects} onOpenProject={onOpenProject} />
      </Box>
    </Box>
  )
}
