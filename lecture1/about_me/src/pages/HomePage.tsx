import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import TuneRoundedIcon from '@mui/icons-material/TuneRounded'
import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import MetricStrip from '../components/about/MetricStrip'
import Paragraphs from '../components/common/Paragraphs'
import Reveal from '../components/common/Reveal'
import SectionHeader from '../components/common/SectionHeader'
import { OPEN_HOME_SETTINGS } from '../components/edit/HomeSettingsDialog'
import CareerJourney from '../components/home/CareerJourney'
import CompetencyGrid from '../components/home/CompetencyGrid'
import HomeHero from '../components/home/HomeHero'
import HomePrinciples from '../components/home/HomePrinciples'
import HomeProjects from '../components/home/HomeProjects'
import HomeSkeleton from '../components/home/HomeSkeleton'
import ResearchGrowth from '../components/home/ResearchGrowth'
import ContactActions from '../components/about/ContactActions'
import ExpertiseGrid from '../components/sections/ExpertiseGrid'
import { ImageViewer, ProjectDialog } from '../components/sections/Projects'
import { useAboutMe } from '../context/AboutMeContext'
import { useHomeData, useProjects } from '../context/PortfolioContext'
import type { GrowthSection, Section } from '../data/types'
import { getSkillsByProject } from '../lib/skills'
import { tokens } from '../theme'
import Typography from '@mui/material/Typography'

/**
 * Home — About Me 데이터에서 관리자가 고른 핵심만 자동으로 보여 준다.
 * 노출·순서·제목·요약은 About Me 의 각 섹션과 homeSettings 에서 온다 (Home 전용 사본 없음).
 */
export default function HomePage() {
  const { data, editMode, hydrated } = useAboutMe()
  const home = useHomeData()
  const { projects: allProjects } = useProjects()
  const [projectId, setProjectId] = useState<string | null>(null)
  const [viewer, setViewer] = useState<{ id: string; index: number } | null>(null)
  const project = allProjects.find((p) => p.id === projectId) ?? null
  const viewerProject = allProjects.find((p) => p.id === viewer?.id) ?? null
  const skillsOf = useCallback((id: string) => getSkillsByProject(id, data), [data])
  const byId = useMemo(() => new Map(data.sections.map((s) => [s.id, s])), [data.sections])
  const growth = (data.sections.find((s) => s.kind === 'growth' && s.showInHome) as GrowthSection | undefined) ?? null
  const showResearch = home.settings.showResearch && (data.basicInfo.researchAreas.length > 0 || home.researchInterests.length > 0)

  if (!hydrated) return <HomeSkeleton />

  const render = (s: Section): ReactNode => {
    const view = home.sections.find((v) => v.id === s.id)!
    switch (s.kind) {
      case 'story':
        return (
          <>
            <Typography sx={{ fontSize: { xs: 17.5, md: 19 }, color: tokens.ink, fontWeight: 500, lineHeight: 1.8, maxWidth: 820, mb: 4.5 }}>{view.summary}</Typography>
            <CareerJourney items={s.items} projects={allProjects} onOpenProject={setProjectId} />
          </>
        )
      case 'skills':
        return (
          <>
            {view.summary && <Typography sx={{ fontSize: 16.5, color: tokens.ink2, maxWidth: 760, mb: 3.5 }}>{view.summary}</Typography>}
            <CompetencyGrid competencies={home.competencies} skills={home.skills} categories={data.skillCategories} />
          </>
        )
      case 'projects':
        return <HomeProjects projects={home.projects} total={allProjects.length} skillsOf={skillsOf} onOpen={setProjectId} onOpenImages={(id) => setViewer({ id, index: 0 })} />
      case 'principles':
        return <HomePrinciples sectionId={s.id} items={s.items} />
      case 'expertise':
        return (
          <>
            <Paragraphs text={view.summary} />
            <ExpertiseGrid items={s.items} projects={allProjects} domains={data.domains} onOpenProject={setProjectId} />
          </>
        )
      case 'growth':
        return <ResearchGrowth current={showResearch ? data.basicInfo.researchAreas : []} interests={showResearch ? home.researchInterests : []} growth={s} />
      default:
        return <Paragraphs text={view.summary} lead />
    }
  }

  // 성장 목표가 Home 에 없으면 연구 관심 분야만 맨 끝에 따로 보여 준다
  const researchAlone = showResearch && !growth
  let n = 0

  return (
    <>
      {editMode && (
        <Container maxWidth="lg" sx={{ pt: 3 }}>
          <Alert
            severity="info"
            icon={<TuneRoundedIcon />}
            action={
              <Button size="small" onClick={() => window.dispatchEvent(new Event(OPEN_HOME_SETTINGS))}>
                Home 구성
              </Button>
            }
          >
            Home 미리보기예요. 저장하기 전 변경 내용은 관리자에게만 보이고, 저장하면 모든 방문자에게 반영돼요.
          </Alert>
        </Container>
      )}

      <Container maxWidth="lg" component="section" aria-labelledby="home-title" sx={{ pt: { xs: 5, md: 10 } }}>
        <HomeHero info={data.basicInfo} showProfile={home.settings.showProfile} />
        {home.metrics.length > 0 && (
          <Box sx={{ mt: { xs: 6, md: 9 } }}>
            <Reveal delay={0.1}>
              <MetricStrip metrics={home.metrics} dense />
            </Reveal>
          </Box>
        )}
      </Container>

      {home.sections.map((v) => {
        const s = byId.get(v.id)
        if (!s) return null
        const showMore = s.kind !== 'growth'
        n += 1
        return (
          <Container key={s.id} maxWidth="lg" component="section" aria-label={s.title} sx={{ mt: { xs: 10, md: 14 } }}>
            <Reveal>
              <SectionHeader
                index={n}
                eyebrow={s.heading}
                title={s.kind === 'growth' && showResearch ? `연구 관심 분야와 ${s.title}` : s.title}
                action={
                  showMore ? (
                    <Button component={RouterLink} to={`/about?section=${encodeURIComponent(s.id)}`} endIcon={<ArrowForwardRoundedIcon />} sx={{ color: tokens.ink }}>
                      더 알아보기
                    </Button>
                  ) : undefined
                }
              />
            </Reveal>
            <Reveal delay={0.04}>{render(s)}</Reveal>
          </Container>
        )
      })}

      {researchAlone && (
        <Container maxWidth="lg" component="section" aria-label="연구 관심 분야" sx={{ mt: { xs: 10, md: 14 } }}>
          <SectionHeader index={n + 1} eyebrow="Research" title="연구 분야와 관심 분야" />
          <ResearchGrowth current={data.basicInfo.researchAreas} interests={home.researchInterests} growth={null} />
        </Container>
      )}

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
                '& .MuiButton-outlined, & .MuiButton-text': { color: tokens.bg, borderColor: 'rgba(247,245,240,0.4)' },
                '& .MuiIconButton-root': { color: tokens.bg },
                '& > div > div': { borderColor: 'rgba(247,245,240,0.4) !important' },
                '& .MuiButton-contained': { bgcolor: tokens.accent, color: tokens.ink, '&:hover': { bgcolor: '#ff8457' } },
              }}
            >
              <ContactActions info={data.basicInfo} />
            </Box>
          </Box>
        </Reveal>
      </Container>

      <ProjectDialog project={project} domains={data.domains} onClose={() => setProjectId(null)} />
      {viewerProject && <ImageViewer images={viewerProject.images} index={viewer?.index ?? null} onClose={() => setViewer(null)} onIndex={(i) => setViewer((v) => (v ? { ...v, index: i } : v))} />}
    </>
  )
}
