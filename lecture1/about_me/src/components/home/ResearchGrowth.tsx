import { tr } from '../../i18n'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import { memo } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import type { GrowthSection, Skill } from '../../data/types'
import { sectionSummary } from '../../lib/portfolio'
import { tokens } from '../../theme'
import Reveal from '../common/Reveal'
import GrowthSteps from '../sections/GrowthSteps'

interface Props {
  current: string[]
  interests: Skill[]
  growth: GrowthSection | null
}

function List({ title, caption, items, tone }: { title: string; caption: string; items: string[]; tone: 'current' | 'future' }) {
  return (
    <Box sx={{ p: { xs: 2.5, md: 3 }, borderRadius: '14px', border: `1px ${tone === 'current' ? 'solid' : 'dashed'} ${tone === 'current' ? tokens.line : tokens.lineStrong}`, bgcolor: tone === 'current' ? tokens.surface : 'transparent', height: '100%' }}>
      <Typography className="mono" sx={{ fontSize: 12, letterSpacing: '0.06em', textTransform: 'uppercase', color: tone === 'current' ? tokens.sageInk : tokens.muted }}>
        {caption}
      </Typography>
      <Typography component="h3" sx={{ fontSize: 19, fontWeight: 700, letterSpacing: '-0.02em', mt: 0.75 }}>
        {title}
      </Typography>
      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, mt: 2, display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
        {items.map((t) => (
          <Box
            component="li"
            key={t}
            sx={{
              fontSize: 14,
              fontWeight: 600,
              px: 1.25,
              py: 0.6,
              borderRadius: '8px',
              bgcolor: tone === 'current' ? tokens.sageSoft : tokens.surface,
              color: tone === 'current' ? tokens.sageInk : tokens.ink2,
              border: tone === 'current' ? 'none' : `1px dashed ${tokens.lineStrong}`,
            }}
          >
            {t}
          </Box>
        ))}
      </Box>
    </Box>
  )
}

/** 현재 연구 분야와 미래 연구 관심 분야를 분명히 나눠 보여 주고, 성장 목표로 잇는다 */
export default memo(function ResearchGrowth({ current, interests, growth }: Props) {
  return (
    <Box>
      {(current.length > 0 || interests.length > 0) && (
        <Reveal>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 1.5 }}>
            {current.length > 0 && <List tone="current" caption="Current Research" title={tr('현재 주요 연구 분야', 'Current research')} items={current} />}
            {interests.length > 0 && <List tone="future" caption="Future Research Interests" title={tr('앞으로 연구하고 싶은 분야', 'What I want to research next')} items={interests.map((s) => s.name)} />}
          </Box>
          {interests.length > 0 && (
            <Typography sx={{ fontSize: 12.5, color: tokens.muted, mt: 1.25 }}>
              {tr('연구 관심 분야는 앞으로의 방향이에요. 이미 확보한 전문성이나 완료된 연구 실적이 아닙니다.', 'Research interests are where I am heading. They are not established expertise or completed research.')}
            </Typography>
          )}
          <Button component={RouterLink} to="/about?section=skills&focus=research" endIcon={<ArrowForwardRoundedIcon />} sx={{ mt: 1.5, color: tokens.navy }}>
            {tr('전체 연구 보기', 'View all research')}
          </Button>
        </Reveal>
      )}
      {growth && (
        <Box sx={{ mt: current.length || interests.length ? { xs: 6, md: 8 } : 0 }}>
          <Reveal>
            <Typography className="mono" sx={{ fontSize: 12.5, letterSpacing: '0.08em', textTransform: 'uppercase', color: tokens.muted }}>
              {growth.heading}
            </Typography>
            <Typography component="h3" sx={{ fontSize: { xs: 21, md: 25 }, fontWeight: 700, letterSpacing: '-0.025em', mt: 1, maxWidth: 820, lineHeight: 1.5 }}>
              {sectionSummary(growth, 200)}
            </Typography>
          </Reveal>
          <GrowthSteps items={growth.items} />
          <Button component={RouterLink} to={`/about?section=${encodeURIComponent(growth.id)}`} endIcon={<ArrowForwardRoundedIcon />} sx={{ mt: 2.5, color: tokens.navy }}>
            {tr('성장 목표 자세히', 'More on my goals')}
          </Button>
        </Box>
      )}
    </Box>
  )
})
