import { projectStatusLabel } from '../../i18n'
import { tr } from '../../i18n'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import NorthEastRoundedIcon from '@mui/icons-material/NorthEastRounded'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react'
import { memo, useEffect, useRef, useState } from 'react'
import type { Domain, DomainId, ProjectItem, TimelineItem } from '../../data/types'
import { tokens } from '../../theme'
import { DOMAIN_COLOR } from '../sections/domain'

interface Props {
  items: TimelineItem[]
  projects: ProjectItem[]
  onOpenProject: (id: string) => void
  /** 쌓인 영역 이름표용 (없으면 줄을 숨긴다) */
  domains?: Domain[]
}

/**
 * 전문성 발전 경로 — International Trade → … → AX/DX.
 * 단계에 마우스를 올리거나(데스크톱) 누르면(모바일·키보드) 관련 학력·연구·컨설팅·프로젝트를 보여 준다.
 * 마지막 단계(AX/DX)까지 앞 단계들이 쌓여 이어진다는 것을 진행선으로 표현한다.
 */
export default memo(function CareerJourney({ items, projects, onOpenProject, domains = [] }: Props) {
  const reduce = useReducedMotion()
  const [active, setActive] = useState(items.length - 1)
  const touched = useRef(false)
  const listRef = useRef<HTMLOListElement>(null)
  const inView = useInView(listRef, { once: true, margin: '0px 0px -25% 0px' })

  // 처음 보일 때 한 번, 첫 단계부터 마지막(AX/DX)까지 차례로 걸어간다 — 사용자가 먼저 고르면 멈춘다
  useEffect(() => {
    if (!inView || reduce || items.length < 2) return
    let i = 0
    setActive(0)
    const t = window.setInterval(() => {
      i += 1
      if (touched.current || i >= items.length) return window.clearInterval(t)
      setActive(i)
    }, 650)
    return () => window.clearInterval(t)
  }, [inView, reduce, items.length])

  const choose = (i: number) => {
    touched.current = true
    setActive(i)
  }

  const current = items[Math.min(active, items.length - 1)]
  if (!current) return null
  // 지금 단계까지 쌓인 영역 (처음 나온 순서대로)
  const stacked = [...new Set(items.slice(0, active + 1).map((it) => it.domain))] as DomainId[]
  const domainName = (id: DomainId) => {
    const d = domains.find((x) => x.id === id)
    return d ? tr(d.ko, d.label) : id
  }
  // 진행선은 지나온 단계의 영역 색으로 이어 칠한다
  const lineGradient = `linear-gradient(90deg, ${items.map((it, i) => `${DOMAIN_COLOR[it.domain]} ${(i / Math.max(1, items.length - 1)) * 100}%`).join(', ')})`
  const related = (current.projectIds ?? []).map((id) => projects.find((p) => p.id === id)).filter((p): p is ProjectItem => !!p)
  const progress = items.length > 1 ? active / (items.length - 1) : 1

  return (
    <Box>
      <Box
        component="ol"
        ref={listRef}
        aria-label={tr('전문성 발전 경로', 'Career path')}
        sx={{
          listStyle: 'none',
          m: 0,
          p: 0,
          position: 'relative',
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: `repeat(${items.length}, minmax(0, 1fr))` },
          gap: { xs: 0.5, md: 0 },
        }}
      >
        {/* 진행선 (데스크톱) */}
        <Box aria-hidden sx={{ display: { xs: 'none', md: 'block' }, position: 'absolute', top: 15, left: `${50 / items.length}%`, right: `${50 / items.length}%`, height: 3, borderRadius: 2, bgcolor: tokens.line, overflow: 'hidden' }}>
          {/* 그라데이션은 전체 너비 기준으로 두고, 덮개를 걷어 내듯 보여 준다 */}
          <Box component={motion.div} animate={{ clipPath: `inset(0 ${(1 - progress) * 100}% 0 0)` }} initial={false} transition={{ type: 'spring', stiffness: 160, damping: 24 }} sx={{ height: '100%', background: lineGradient }} />
        </Box>
        {items.map((it, i) => {
          const on = i === active
          const passed = i <= active
          const last = i === items.length - 1
          return (
            <Box component="li" key={it.id} sx={{ position: 'relative', minWidth: 0 }}>
              <ButtonBase
                onMouseEnter={() => choose(i)}
                onFocus={() => choose(i)}
                onClick={() => choose(i)}
                aria-pressed={on}
                aria-label={tr(`${i + 1}단계 ${it.label}: ${it.title}`, `Step ${i + 1} ${it.label}: ${it.title}`)}
                sx={{
                  width: '100%',
                  display: 'flex',
                  flexDirection: { xs: 'row', md: 'column' },
                  alignItems: 'center',
                  justifyContent: 'flex-start',
                  gap: { xs: 1.5, md: 1.25 },
                  px: { xs: 1.25, md: 0.5 },
                  py: { xs: 1, md: 0 },
                  borderRadius: '10px',
                  textAlign: { xs: 'left', md: 'center' },
                  bgcolor: { xs: on ? tokens.surface : 'transparent', md: 'transparent' },
                  border: { xs: `1px solid ${on ? tokens.lineStrong : 'transparent'}`, md: 'none' },
                  '&:hover .jr-dot, &.Mui-focusVisible .jr-dot': { transform: 'scale(1.12)' },
                  '&.Mui-focusVisible': { outline: `2px solid ${tokens.navy}`, outlineOffset: 2 },
                }}
              >
                <Box
                  className="jr-dot"
                  aria-hidden
                  sx={{
                    position: 'relative',
                    zIndex: 1,
                    flexShrink: 0,
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    display: 'grid',
                    placeItems: 'center',
                    fontFamily: tokens.mono,
                    fontSize: 12,
                    fontWeight: 600,
                    transition: 'transform .2s, background-color .2s, color .2s',
                    bgcolor: on ? (last ? tokens.accent : tokens.navy) : passed ? tokens.surface : tokens.bg,
                    color: on ? (last ? tokens.navy : '#fff') : passed ? tokens.navy : tokens.muted,
                    border: `2px solid ${on ? (last ? tokens.accent : tokens.navy) : passed ? DOMAIN_COLOR[it.domain] : tokens.lineStrong}`,
                    boxShadow: on ? `0 0 0 5px ${last ? tokens.accentSoft : tokens.navySoft}` : 'none',
                  }}
                >
                  {String(i + 1).padStart(2, '0')}
                </Box>
                <Typography component="span" sx={{ fontSize: { xs: 15, md: 13.5 }, fontWeight: on ? 700 : 600, color: on ? tokens.navy : passed ? tokens.ink2 : tokens.muted, lineHeight: 1.35, px: { md: 0.5 }, transition: 'color .2s' }}>
                  {it.label}
                </Typography>
              </ButtonBase>
            </Box>
          )
        })}
      </Box>

      {domains.length > 0 && (
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 0.75, mt: { xs: 2.5, md: 3.5 } }}>
          <Typography className="mono" sx={{ fontSize: 11.5, color: tokens.muted, letterSpacing: '0.04em', mr: 0.5 }}>
            {tr('쌓인 영역', 'STACKED')}
          </Typography>
          <AnimatePresence initial={false} mode="popLayout">
            {stacked.map((d) => (
              <motion.span
                key={d}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.25, ease: tokens.ease }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 6, background: tokens.mist, border: `1px solid ${tokens.line}`, fontSize: 13, fontWeight: 600, color: tokens.navy }}
              >
                <span aria-hidden style={{ width: 8, height: 8, borderRadius: 2, background: DOMAIN_COLOR[d] }} />
                {domainName(d)}
              </motion.span>
            ))}
          </AnimatePresence>
        </Box>
      )}

      <Box aria-live="polite" sx={{ mt: { xs: 2.5, md: 2 }, minHeight: { md: 196 } }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={current.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22 }}>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.4fr) minmax(0, 1fr)' },
                gap: { xs: 2.5, md: 5 },
                p: { xs: 2.5, md: 3.5 },
                borderRadius: '14px',
                bgcolor: tokens.surface,
                borderTop: `3px solid ${DOMAIN_COLOR[current.domain]}`,
                border: `1px solid ${tokens.line}`,
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography className="mono" sx={{ fontSize: 12, color: tokens.muted, display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <Box component="span" aria-hidden sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: DOMAIN_COLOR[current.domain] }} />
                  STEP {String(active + 1).padStart(2, '0')} · {current.label}
                </Typography>
                <Typography component="h3" sx={{ fontSize: { xs: 20, md: 23 }, fontWeight: 700, letterSpacing: '-0.025em', mt: 1, color: tokens.navy }}>
                  {current.title}
                </Typography>
                <Typography sx={{ fontSize: 15.5, color: tokens.ink2, mt: 1, lineHeight: 1.75 }}>{current.description}</Typography>
                {current.tags.length > 0 && (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1.75 }}>
                    {current.tags.map((t) => (
                      <Chip key={t} label={t} size="small" sx={{ fontFamily: tokens.mono, fontSize: 11.5, bgcolor: tokens.mist, borderRadius: '6px' }} />
                    ))}
                  </Box>
                )}
              </Box>
              <Box sx={{ minWidth: 0, borderLeft: { md: `1px solid ${tokens.line}` }, pl: { md: 4 } }}>
                <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: tokens.muted }}>{tr('관련 연구·개발 활동', 'Related research & development')}</Typography>
                {related.length ? (
                  <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, mt: 1, display: 'grid', gap: 0.75 }}>
                    {related.map((p) => (
                      <li key={p.id}>
                        <ButtonBase
                          onClick={() => onOpenProject(p.id)}
                          sx={{ width: '100%', justifyContent: 'space-between', gap: 1, px: 1.5, py: 1.1, borderRadius: '8px', border: `1px solid ${tokens.line}`, textAlign: 'left', transition: 'border-color .2s, background-color .2s', '&:hover': { borderColor: tokens.navy, bgcolor: tokens.navySoft } }}
                        >
                          <Box sx={{ minWidth: 0 }}>
                            <Typography sx={{ fontSize: 14.5, fontWeight: 700 }}>{p.title}</Typography>
                            <Typography sx={{ fontSize: 12, color: tokens.muted }}>{projectStatusLabel(p.status)}</Typography>
                          </Box>
                          <NorthEastRoundedIcon sx={{ fontSize: 16, color: tokens.muted }} />
                        </ButtonBase>
                      </li>
                    ))}
                  </Box>
                ) : (
                  <Typography sx={{ fontSize: 14, color: tokens.muted, mt: 1 }}>{tr('학력·기반 지식 단계예요. 이후 단계의 연구와 개발로 이어집니다.', 'A foundation stage in education. It leads into the research and development that follow.')}</Typography>
                )}
              </Box>
            </Box>
          </motion.div>
        </AnimatePresence>
      </Box>
    </Box>
  )
})
