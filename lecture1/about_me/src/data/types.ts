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
  metrics: Metric[]
}

export interface TimelineItem {
  id: string
  label: string
  title: string
  description: string
  tags: string[]
  domain: DomainId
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

export interface ProjectImage {
  id: string
  src: string
  caption: string
}

export interface ProjectItem {
  id: string
  title: string
  subtitle: string
  status: ProjectStatus
  summary: string
  purpose: string
  features: string[]
  techStack: string[]
  links: LinkItem[]
  images: ProjectImage[]
  domains: DomainId[]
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

export interface AboutMeData {
  version: number
  basicInfo: BasicInfo
  domains: Domain[]
  domainLinks: DomainLink[]
  sections: Section[]
}
