import type { Competency, HomeSettings } from './types'

/**
 * Home 화면 기본 구성.
 * 핵심 역량 그룹은 실제 스킬 카테고리·스킬과 연결만 하고, 세부 숙련도를 평균한 종합 점수는 만들지 않는다.
 */
export const defaultCompetencies: Competency[] = [
  {
    id: 'c-consulting',
    title: 'Management Consulting',
    description: '기업 경영진단, 경영전략 및 업무 프로세스 개선',
    icon: 'lucide:briefcase-business',
    categoryIds: ['business'],
    skillIds: ['management-consulting', 'business-strategy', 'business-process-analysis', 'esg-consulting'],
  },
  {
    id: 'c-ai-ml',
    title: 'Artificial Intelligence & Machine Learning',
    description: '머신러닝, 딥러닝 및 인공지능 모델 연구',
    icon: 'lucide:brain',
    categoryIds: ['ai-ml'],
    skillIds: ['machine-learning', 'deep-learning', 'transformer', 'computer-vision'],
  },
  {
    id: 'c-forecasting',
    title: 'Time Series Forecasting',
    description: '거시경제, 산업지표 및 LLM 기반 시계열 예측',
    icon: 'lucide:trending-up',
    categoryIds: [],
    skillIds: ['time-series-forecasting', 'timellm', 'timegpt', 'econometrics'],
  },
  {
    id: 'c-economics',
    title: 'Economics & Econometrics',
    description: '경제학, 계량경제학 및 데이터 기반 의사결정',
    icon: 'lucide:landmark',
    categoryIds: ['math-stats'],
    skillIds: ['econometrics', 'economic-analysis', 'statistics', 'regression-analysis'],
  },
  {
    id: 'c-ai-engineering',
    title: 'AI Engineering',
    description: 'LLM, RAG, Fine-Tuning, 멀티모달 AI 및 AI Agent',
    icon: 'lucide:cpu',
    categoryIds: ['ai-engineering'],
    skillIds: ['large-language-models', 'rag', 'fine-tuning', 'multimodal-ai', 'ai-agent'],
  },
  {
    id: 'c-fullstack',
    title: 'Full-Stack Development',
    description: 'Python, React, Next.js, Supabase 및 API 기반 서비스 개발',
    icon: 'lucide:code',
    categoryIds: ['frontend', 'backend'],
    skillIds: ['python', 'react', 'nextjs', 'supabase', 'rest-api'],
  },
  {
    id: 'c-automation',
    title: 'AX/DX & Business Automation',
    description: '기업 업무 자동화 및 AI 기반 업무 시스템 구축',
    icon: 'lucide:workflow',
    categoryIds: [],
    skillIds: ['ax-dx-consulting', 'workflow-automation', 'ai-solution-development', 'document-intelligence'],
  },
  {
    id: 'c-research-education',
    title: 'Research & Education',
    description: '학술 연구, 대학 교육 및 기술 커뮤니케이션',
    icon: 'lucide:graduation-cap',
    categoryIds: ['research-education'],
    skillIds: ['academic-research', 'university-education', 'technical-communication', 'research-methodology'],
  },
]

export const defaultHomeSettings: HomeSettings = {
  showProfile: true,
  showMetrics: true,
  showResearch: true,
  maxSkills: 8,
  maxProjects: 4,
  skillSortBy: 'featured',
}

/** v3 기본 한 줄 소개. 사용자가 고치지 않았으면 v4 문구로 바꾼다 */
export const V3_TAGLINE = '경영을 이해하고, 인공지능을 연구하며, 기술로 현장의 변화를 설계합니다.'

/** v2 이하에서 쓰던 기본 문구. 사용자가 고치지 않았을 때만 v3 문구로 바꾼다 */
export const LEGACY_DEFAULTS = {
  tagline: '경영을 이해하고, 기술을 연구하며, 현장의 변화를 설계합니다.',
  experience: '15년 실무 경력 · 7년 이상 컨설팅 경력',
  storyTitle: 'AX 커리어 스토리',
  researchAreas: ['Artificial Intelligence', 'Machine Learning & Deep Learning', 'Time Series Forecasting', 'Large Language Models', 'Applied Economics', 'AI Safety & Control'],
}
