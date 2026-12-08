import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Container from '@mui/material/Container'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import EastRoundedIcon from '@mui/icons-material/EastRounded'
import SyncAltRoundedIcon from '@mui/icons-material/SyncAltRounded'
import { useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import ContactActions from '../components/about/ContactActions'
import MetricStrip from '../components/about/MetricStrip'
import { initialsOf } from '../components/about/ProfileHero'
import TiltAvatar from '../components/about/TiltAvatar'
import Paragraphs from '../components/common/Paragraphs'
import Reveal from '../components/common/Reveal'
import SectionHeader from '../components/common/SectionHeader'
import { DOMAIN_COLOR } from '../components/sections/domain'
import GrowthSteps from '../components/sections/GrowthSteps'
import PrinciplesList from '../components/sections/PrinciplesList'
import { ProjectDialog, ProjectGrid } from '../components/sections/Projects'
import { allProjects } from '../components/sections/SectionBody'
import HomeSkills from '../components/skills/HomeSkills'
import { useAboutMe } from '../context/AboutMeContext'
import { getHomeSections } from '../data/aboutMeData'
import type { AboutMeData, Section } from '../data/types'
import { tokens } from '../theme'

/** 홈에서는 각 섹션의 요약만 보여 주고, 자세한 내용은 About Me 로 보낸다 */
function Preview({ section, data, onOpenProject }: { section: Section; data: AboutMeData; onOpenProject: (id: string) => void }) {
  switch (section.kind) {
    case 'story':
      return (
        <>
          <Paragraphs text={section.content} lead limit={1} />
          <Box component="ol" aria-label="커리어 흐름" sx={{ listStyle: 'none', m: 0, p: 0, mt: 3.5, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
            {section.items.map((it, i) => (
              <Box component="li" key={it.id} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, px: 1.25, py: 0.6, borderRadius: 1.5, border: `1px solid ${tokens.line}`, bgcolor: tokens.surface, fontSize: 14, fontWeight: 600 }}>
                  <Box aria-hidden sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: i === section.items.length - 1 ? tokens.accent : DOMAIN_COLOR[it.domain] }} />
                  {it.label}
                </Box>
                {i < section.items.length - 1 && <EastRoundedIcon aria-hidden sx={{ fontSize: 16, color: tokens.lineStrong }} />}
              </Box>
            ))}
          </Box>
        </>
      )
    case 'expertise':
      return (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' }, borderTop: `1px solid ${tokens.line}` }}>
          {section.items.map((it) => (
            <Box key={it.id} sx={{ py: 2.5, pr: 3, borderBottom: `1px solid ${tokens.line}` }}>
              <Typography sx={{ fontSize: 12, color: tokens.muted, display: 'flex', alignItems: 'center', gap: 0.75 }} className="mono">
                <Box component="span" sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: DOMAIN_COLOR[it.domain] }} />
                {it.skills.length} skills
              </Typography>
              <Typography component="h3" sx={{ fontSize: 17.5, fontWeight: 700, mt: 0.75, letterSpacing: '-0.015em' }}>
                {it.title}
              </Typography>
              <Typography sx={{ fontSize: 14.5, color: tokens.ink2, mt: 0.5 }}>{it.summary}</Typography>
            </Box>
          ))}
        </Box>
      )
    case 'principles':
      return <PrinciplesList items={section.items} compact />
    case 'projects':
      return <ProjectGrid items={section.items} onOpen={onOpenProject} />
    case 'skills':
      return (
        <>
          <Paragraphs text={section.content} limit={1} />
          <Box sx={{ mt: 3.5 }}>
            <HomeSkills data={data} onOpenProject={onOpenProject} />
          </Box>
        </>
      )
    case 'growth':
      return (
        <>
          <Paragraphs text={section.content} lead limit={1} />
          <GrowthSteps items={section.items} />
        </>
      )
    default:
      return <Paragraphs text={section.content} lead limit={2} />
  }
}

export default function HomePage() {
  const { data, editMode } = useAboutMe()
  const info = data.basicInfo
  const sections = getHomeSections(data)
  const [projectId, setProjectId] = useState<string | null>(null)
  const project = allProjects(data).find((p) => p.id === projectId) ?? null

  return (
    <>
      <Container maxWidth="lg" component="section" aria-labelledby="home-name" sx={{ pt: { xs: 6, md: 11 } }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) auto' }, gap: { xs: 4, md: 8 }, alignItems: 'center' }}>
          <Box sx={{ minWidth: 0, order: { xs: 2, md: 1 } }}>
            <Reveal>
              <Typography className="mono" sx={{ fontSize: 12.5, letterSpacing: '0.08em', textTransform: 'uppercase', color: tokens.muted }}>
                {info.roles.join(' · ')}
              </Typography>
            </Reveal>
            <Reveal delay={0.05}>
              <Typography id="home-name" component="h1" sx={{ fontSize: { xs: 38, sm: 48, md: 64 }, fontWeight: 700, letterSpacing: '-0.045em', lineHeight: 1.12, mt: 2, maxWidth: 820 }}>
                {info.tagline}
              </Typography>
            </Reveal>
            <Reveal delay={0.1}>
              <Typography sx={{ fontSize: { xs: 17, md: 19 }, color: tokens.ink2, mt: 2.5 }}>
                <Box component="strong" sx={{ color: tokens.ink }}>
                  {info.name}
                </Box>{' '}
                <Box component="span" className="mono" sx={{ fontSize: '0.9em', color: tokens.muted }}>
                  {info.englishName}
                </Box>{' '}
                · {info.experience}
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.25, mt: 4, alignItems: 'center' }}>
                <Button component={RouterLink} to="/about" variant="contained" size="large" endIcon={<ArrowForwardRoundedIcon />}>
                  About Me
                </Button>
                <ContactActions info={info} />
              </Box>
            </Reveal>
          </Box>
          <Box sx={{ order: { xs: 1, md: 2 }, justifySelf: { xs: 'start', md: 'end' } }}>
            <Reveal>
              <TiltAvatar src={info.photo} name={info.name} initials={initialsOf(info.englishName, info.name)} size={{ xs: 120, md: 260 }} />
            </Reveal>
          </Box>
        </Box>
        <Box sx={{ mt: { xs: 6, md: 9 } }}>
          <Reveal delay={0.1}>
            <MetricStrip metrics={info.metrics} dense />
          </Reveal>
        </Box>
      </Container>

      {sections.map((s, i) => (
        <Container key={s.id} maxWidth="lg" component="section" aria-label={s.title} sx={{ mt: { xs: 10, md: 14 } }}>
          <Reveal>
            <SectionHeader
              index={i + 1}
              eyebrow={s.heading}
              title={s.title}
              action={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {editMode && (
                    <Tooltip title="About Me 데이터와 연결된 섹션이에요. 노출 여부와 내용은 About Me 편집 화면에서 바꿔요.">
                      <Chip icon={<SyncAltRoundedIcon />} label="About Me 연동" size="small" sx={{ bgcolor: tokens.sageSoft, color: tokens.sageInk, fontWeight: 700 }} />
                    </Tooltip>
                  )}
                  <Button component={RouterLink} to={`/about?section=${encodeURIComponent(s.id)}`} endIcon={<ArrowForwardRoundedIcon />} sx={{ color: tokens.ink }}>
                    자세히
                  </Button>
                </Box>
              }
            />
          </Reveal>
          <Reveal delay={0.05}>
            <Preview section={s} data={data} onOpenProject={setProjectId} />
          </Reveal>
        </Container>
      ))}

      <Container maxWidth="lg" sx={{ mt: { xs: 12, md: 16 } }}>
        <Reveal>
          <Box sx={{ bgcolor: tokens.ink, color: tokens.bg, borderRadius: 4, p: { xs: 4, md: 7 }, display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: 'minmax(0,1fr) auto' }, alignItems: 'end' }}>
            <Box>
              <Typography className="mono" sx={{ fontSize: 12.5, letterSpacing: '0.08em', textTransform: 'uppercase', opacity: 0.7 }}>
                Let’s Talk
              </Typography>
              <Typography component="h2" sx={{ fontSize: { xs: 26, md: 36 }, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.3, mt: 1.5, maxWidth: 640 }}>
                기업의 문제를 AI로 풀 방법이 궁금하다면 이야기 나눠요.
              </Typography>
            </Box>
            <Box
              sx={{
                '& .MuiButton-outlined': { color: tokens.bg, borderColor: 'rgba(247,245,240,0.4)' },
                '& .MuiButton-contained': { bgcolor: tokens.accent, color: tokens.ink, '&:hover': { bgcolor: '#ff8457' } },
                '& .MuiButton-root.Mui-disabled': { color: 'rgba(247,245,240,0.55)', borderColor: 'rgba(247,245,240,0.25)' },
              }}
            >
              <ContactActions info={info} />
            </Box>
          </Box>
        </Reveal>
      </Container>

      <ProjectDialog project={project} domains={data.domains} onClose={() => setProjectId(null)} />
    </>
  )
}
