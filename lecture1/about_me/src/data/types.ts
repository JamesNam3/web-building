// About Me 데이터 타입 — About Me 페이지와 Home 화면이 같은 구조를 공유한다.

export type DomainId = 'business' | 'economics' | 'ai' | 'software' | 'consulting' | 'education'

export interface Metric {
  id: string
  label: string
  /** 화면에 보이는 값. 숫자 부분만 카운트업된다. 예: "15+", "200+" */
  value: string
  /** 측정 기준과 의미 (Tooltip) */
  note: string
  /** 수치 아래 작은 보조 문구. 예: 게재 실적이 아님을 명시 */
  caption?: string
  /** Home 성과 지표에 표시할지 (기본 true) */
  showInHome?: boolean
}

export interface LinkItem {
  label: string
  url: string
}

export interface BasicInfo {
  name: string
  englishName: string
  tagline: string
  roles: string[]
  education: string[]
  major: string
  researchAreas: string[]
  experience: string
  qualifications: string[]
  affiliations: string[]
  /** 이미지 data URL 또는 http(s) URL. 비어 있으면 이니셜 아바타 */
  photo: string
  /** 전체 이메일 주소. 도메인이 정해지기 전에는 비워 둔다 */
  email: string
  /** 도메인 입력 전 표시용 아이디 */
  emailUser: string
  linkedin: string
  /** GitHub 프로필 주소. 비어 있으면 아이콘을 숨긴다 */
  github?: string
  /** 이력서 PDF 주소(공유 링크). 비어 있으면 '이력서' 버튼을 숨긴다 */
  resumeUrl?: string
  metrics: Metric[]
  /** Home 첫 화면 영문 헤드라인 (예: From Business to Artificial Intelligence) */
  headline: string
  /** Home 첫 화면 소개 문단 */
  intro: string
  /** Home 첫 화면 전문 분야 */
  specialties: string[]
}

export interface TimelineItem {
  id: string
  label: string
  title: string
  description: string
  tags: string[]
  domain: DomainId
  /** 이 단계와 이어진 연구·개발 활동 (projects 섹션 item id) */
  projectIds?: string[]
}

export interface ExpertiseItem {
  id: string
  title: string
  summary: string
  skills: string[]
  /** 이 역량을 실제로 쓴 연구·개발 활동 (projects 섹션 item id) */
  projectIds: string[]
  domain: DomainId
}

export interface PrincipleItem {
  id: string
  title: string
  english: string
  meaning: string
  example: string
}

export type ProjectStatus = '연구 중' | '개발 중' | '운영 중' | '완료'
export const PROJECT_STATUSES: ProjectStatus[] = ['연구 중', '개발 중', '운영 중', '완료']

/** 화면 이미지 위의 설명 점 — 위치는 이미지 기준 % (0~100) */
export interface Hotspot {
  id: string
  x: number
  y: number
  label: string
}

export interface ProjectImage {
  id: string
  src: string
  caption: string
  /** 관리자가 직접 찍은 설명 점. 없으면 표시하지 않는다 */
  hotspots?: Hotspot[]
}

export interface ProjectItem {
  id: string
  title: string
  subtitle: string
  status: ProjectStatus
  summary: string
  purpose: string
  features: string[]
  /** 내 역할 (예: 기획·데이터 모델 설계·전체 개발). 비어 있으면 화면에 안 보임 */
  role?: string
  /** 성과 — 한 줄에 하나. 가능하면 수치로 (예: 보고서 작성 시간 60% 단축). 비어 있으면 안 보임 */
  outcomes?: string[]
  techStack: string[]
  links: LinkItem[]
  images: ProjectImage[]
  domains: DomainId[]
  /** false 면 방문자에게 숨긴다 (관리자 편집 화면에서만 보임). 기본 true */
  isPublished?: boolean
  /** Home 대표 프로젝트 후보. 기본 true */
  showInHome?: boolean
  /** Home 에서 먼저 보여 줄 대표 프로젝트 */
  featured?: boolean
  /** Home 표시 순서 (작을수록 먼저) */
  displayOrder?: number
}

export interface GrowthItem {
  id: string
  stage: string
  title: string
  description: string
}

interface SectionBase {
  id: string
  title: string
  /** 영문 소제목 (예: From Business to Artificial Intelligence) */
  heading: string
  /** 본문. 빈 줄(\n\n)로 문단 구분 */
  content: string
  showInHome: boolean
  /** Home 에 보여 줄 2~3줄 요약. 비어 있으면 본문에서 자동 요약 */
  summary?: string
  /** Home 표시 순서 (작을수록 먼저). About Me 탭 순서와는 별개 */
  displayOrder?: number
}

export interface StorySection extends SectionBase {
  kind: 'story'
  items: TimelineItem[]
}
export interface ExpertiseSection extends SectionBase {
  kind: 'expertise'
  items: ExpertiseItem[]
}
export interface PrinciplesSection extends SectionBase {
  kind: 'principles'
  items: PrincipleItem[]
}
export interface ProjectsSection extends SectionBase {
  kind: 'projects'
  items: ProjectItem[]
}
export interface GrowthSection extends SectionBase {
  kind: 'growth'
  items: GrowthItem[]
}
/** 핵심 기술 및 전문 역량 — 스킬 데이터(AboutMeData.skills)를 그린다 */
export interface SkillsSectionData extends SectionBase {
  kind: 'skills'
}
/** 본문만 있는 섹션 (개인적인 이야기, 새로 추가하는 섹션) */
export interface TextSection extends SectionBase {
  kind: 'text'
}

export type Section =
  | StorySection
  | ExpertiseSection
  | PrinciplesSection
  | ProjectsSection
  | GrowthSection
  | SkillsSectionData
  | TextSection

export type SectionKind = Section['kind']

export interface Domain {
  id: DomainId
  label: string
  ko: string
  description: string
  /** 관련 학력·경력·자격 */
  career: string[]
  /** 관련 연구·관심 분야 */
  research: string[]
}

export interface DomainLink {
  from: DomainId
  to: DomainId
  label: string
}

/* ---------------- Skills ---------------- */

export type SkillAssessment = 'self-assessed' | 'verified' | 'not-evaluated'
export type SkillStatus = 'professional' | 'research' | 'learning' | 'interest'
/** 스킬이 특정 프로젝트에 쓰인 정도 (Skill Matrix) */
export type SkillLinkStatus = 'applied' | 'building' | 'research' | 'review'

export interface Skill {
  id: string
  /** 'si:<simple-icons slug>' | 'lucide:<이름>' | 이미지 URL. 비면 이니셜 */
  icon: string
  name: string
  /** 0~100 자기평가 수치. null 이면 Not Evaluated */
  level: number | null
  /** SkillCategory.id */
  category: string
  description: string
  application: string
  evidence: string[]
  /** 프로젝트 item id (projects 섹션) */
  relatedProjects: string[]
  /** 프로젝트별 적용 상태를 직접 지정할 때만. 없으면 프로젝트 진행 상태에서 계산 */
  projectStatus?: Record<string, SkillLinkStatus>
  /** 종합 역량(예: AI Solution Development)을 이루는 세부 스킬 id */
  relatedSkills?: string[]
  showInHome: boolean
  featured: boolean
  displayOrder: number
  assessmentType: SkillAssessment
  status: SkillStatus
  updatedAt: string | null
}

export interface SkillCategory {
  id: string
  name: string
  ko: string
  description: string
  /** 카테고리 구분용 절제된 색 (점·아이콘 배경·얇은 선에만 사용) */
  color: string
}

/** 스킬 네트워크의 전문 영역 노드 */
export interface SkillNetworkNode {
  id: string
  label: string
  ko: string
  description: string
  categoryIds: string[]
  skillIds: string[]
}

export interface SkillSettings {
  /** @deprecated v3 부터 homeSettings.maxSkills 를 쓴다 (예전 데이터 호환용) */
  homeLimit?: number
  /** 숙련도 표시 방식 */
  levelDisplay: 'percent' | 'level' | 'both'
  network: { center: string; nodes: SkillNetworkNode[]; links: [string, string][] }
}

/** Home 핵심 역량 그룹 — 실제 스킬 카테고리·스킬과 연결. 종합 점수는 만들지 않는다 */
export interface Competency {
  id: string
  title: string
  description: string
  /** SkillIcon 키 (lucide:<이름> | si:<slug> | URL) */
  icon: string
  categoryIds: string[]
  skillIds: string[]
}

export type HomeSkillSort = 'featured' | 'custom' | 'level' | 'balanced'

/** Home 화면 구성. 섹션별 노출·순서·제목·요약은 각 섹션(showInHome, displayOrder, title, summary)에 둔다 */
export interface HomeSettings {
  showProfile: boolean
  showMetrics: boolean
  showResearch: boolean
  maxSkills: number
  maxProjects: number
  skillSortBy: HomeSkillSort
}

export interface AboutMeData {
  version: number
  basicInfo: BasicInfo
  domains: Domain[]
  domainLinks: DomainLink[]
  sections: Section[]
  skillCategories: SkillCategory[]
  skills: Skill[]
  skillSettings: SkillSettings
  competencies: Competency[]
  homeSettings: HomeSettings
}
