import { tr } from '../i18n'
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
import HomeHero, { countSolutions, HERO_TECH_IDS, publishedProjects, useHeroLayout } from '../components/home/HomeHero'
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
import RiseText from '../components/fx/RiseText'

/**
 * Home — About Me 데이터에서 관리자가 고른 핵심만 자동으로 보여 준다.
 * 노출·순서·제목·요약은 About Me 의 각 섹션과 homeSettings 에서 온다 (Home 전용 사본 없음).
 */
export default function HomePage() {
  const { data, editMode, hydrated } = useAboutMe()
  const home = useHomeData()
  const heroLayout = useHeroLayout()
  const { projects: allProjects } = useProjects()
  const [projectId, setProjectId] = useState<string | null>(null)
  const [viewer, setViewer] = useState<{ id: string; index: number } | null>(null)
  const project = allProjects.find((p) => p.id === projectId) ?? null
  const viewerProject = allProjects.find((p) => p.id === viewer?.id) ?? null
  const skillsOf = useCallback((id: string) => getSkillsByProject(id, data), [data])
  const byId = useMemo(() => new Map(data.sections.map((s) => [s.id, s])), [data.sections])
  const growth = (data.sections.find((s) => s.kind === 'growth' && s.showInHome) as GrowthSection | undefined) ?? null
  const heroTech = useMemo(() => HERO_TECH_IDS.map((id) => data.skills.find((k) => k.id === id)).filter((k): k is NonNullable<typeof k> => !!k), [data.skills])
  const showResearch = home.settings.showResearch && (data.basicInfo.researchAreas.length > 0 || home.researchInterests.length > 0)

  if (!hydrated) return <HomeSkeleton />

  const render = (s: Section): ReactNode => {
    const view = home.sections.find((v) => v.id === s.id)!
    switch (s.kind) {
      case 'story':
        return (
          <>
            <Typography sx={{ fontSize: { xs: 18, md: 24 }, color: tokens.ink, fontWeight: 400, letterSpacing: '-0.02em', lineHeight: 1.6, maxWidth: 880, ml: { md: '272px' }, mb: { xs: 5, md: 7 } }}>{view.summary}</Typography>
            <CareerJourney items={s.items} projects={allProjects} onOpenProject={setProjectId} domains={data.domains} />
          </>
        )
      case 'skills':
        return (
          <>
            {view.summary && <Typography sx={{ fontSize: { xs: 18, md: 24 }, letterSpacing: '-0.02em', lineHeight: 1.6, maxWidth: 880, ml: { md: '272px' }, mb: { xs: 5, md: 7 } }}>{view.summary}</Typography>}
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

      <Container maxWidth="lg" component="section" aria-labelledby="home-title" sx={{ pt: heroLayout.desktop ? 12 : heroLayout.tablet ? 8 : 4, px: heroLayout.mobile ? 2.5 : heroLayout.tablet ? 4 : undefined }}>
        <HomeHero info={data.basicInfo} showProfile={home.settings.showProfile} metrics={home.metrics} tech={heroTech} projectsOnHome={home.sections.some((v) => byId.get(v.id)?.kind === 'projects')} featured={home.projects[0] ?? null} solutionCount={countSolutions(allProjects)} projects={publishedProjects(allProjects)} onOpenProject={setProjectId} domains={data.domains} links={data.domainLinks} still={editMode} />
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
        const dark = s.kind === 'projects'
        n += 1
        const body = (
          <Container maxWidth="lg">
            <Reveal>
              <SectionHeader
                split
                index={n}
                eyebrow={s.heading}
                title={s.kind === 'growth' && showResearch ? tr(`연구 관심 분야와 ${s.title}`, `Research Interests & ${s.title}`) : s.title}
                action={
                  showMore ? (
                    <Button component={RouterLink} to={`/about?section=${encodeURIComponent(s.id)}`} endIcon={<ArrowForwardRoundedIcon />} sx={{ color: 'inherit', px: 0, fontSize: 16, fontWeight: 500 }}>
                      {tr('더 알아보기', 'Learn more')}
                    </Button>
                  ) : undefined
                }
              />
            </Reveal>
            <Reveal delay={0.04}>{render(s)}</Reveal>
          </Container>
        )
        // 프로젝트는 화면 너비 전체를 쓰는 딥 네이비 띠 (모서리는 절제해서)
        return dark ? (
          <Box
            key={s.id}
            component="section"
            id={`home-${s.kind}`}
            tabIndex={-1}
            aria-label={s.title}
            data-theme="dark"
            sx={{ mt: { xs: 10, md: 16 }, outline: 'none', bgcolor: tokens.dark, color: '#fff', borderRadius: { xs: '16px', md: '24px' }, py: { xs: 8, md: 14 } }}
          >
            {body}
          </Box>
        ) : (
          <Box key={s.id} component="section" id={`home-${s.kind}`} tabIndex={-1} aria-label={s.title} sx={{ mt: { xs: 10, md: 16 }, outline: 'none' }}>
            {body}
          </Box>
        )
      })}

      {researchAlone && (
        <Container maxWidth="lg" component="section" aria-label={tr('연구 관심 분야', 'Research interests')} sx={{ mt: { xs: 10, md: 14 } }}>
          <SectionHeader split index={n + 1} eyebrow="Research" title={tr('연구 분야와 관심 분야', 'Research Areas & Interests')} />
          <ResearchGrowth current={data.basicInfo.researchAreas} interests={home.researchInterests} growth={null} />
        </Container>
      )}

      <Box component="section" aria-labelledby="cta-title" data-theme="dark" sx={{ mt: { xs: 12, md: 18 }, bgcolor: tokens.dark, color: '#fff', borderRadius: { xs: '16px 16px 0 0', md: '24px 24px 0 0' }, pt: { xs: 9, md: 16 }, pb: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <Typography component="p" sx={{ fontSize: 13, fontWeight: 500, letterSpacing: '0.06em', textTransform: 'uppercase', opacity: 0.6 }}>
            Let’s talk
          </Typography>
          <Typography id="cta-title" component="h2" sx={{ fontSize: { xs: 38, sm: 56, md: 88 }, fontWeight: 600, letterSpacing: '-0.055em', lineHeight: 1.05, mt: 2.5, maxWidth: 1000, textWrap: 'balance' }}>
            <RiseText text={tr('기업의 문제를 AI로 풀 방법, 함께 이야기해요.', 'Let’s talk about solving your business problems with AI.')} />
          </Typography>
          <Box
            sx={{
              mt: { xs: 5, md: 7 },
              pt: { xs: 4, md: 5 },
              borderTop: '1px solid rgba(255,255,255,0.16)',
              '& .MuiButton-root': { color: '#fff', fontSize: { md: 17 } },
              '& .MuiIconButton-root': { color: '#fff', borderColor: 'rgba(255,255,255,0.2) !important' },
              '& > div > div': { borderColor: 'rgba(255,255,255,0.32) !important' },
              '& .MuiButton-outlined': { borderColor: 'rgba(255,255,255,0.32)' },
            }}
          >
            <ContactActions info={data.basicInfo} />
          </Box>
        </Container>
      </Box>

      <ProjectDialog project={project} domains={data.domains} onClose={() => setProjectId(null)} />
      {viewerProject && <ImageViewer images={viewerProject.images} index={viewer?.index ?? null} onClose={() => setViewer(null)} onIndex={(i) => setViewer((v) => (v ? { ...v, index: i } : v))} />}
    </>
  )
}
