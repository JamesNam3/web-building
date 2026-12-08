import type { Skill, SkillCategory, SkillSettings, SkillStatus } from './types'

/**
 * 스킬 초기 데이터.
 * 숙련도(level)는 화면 구성을 위한 "잠정 자기평가" 값이다. 공인 평가가 아니며 편집 화면에서 수정·확정한다.
 * 프로젝트 이름에만 등장하고 숙련도를 받지 않은 기술(K-ESG, DINOv3, TimeLLM, TimeGPT, 종합 역량)은 level: null (Not Evaluated).
 * 적용 사례(evidence)는 기존에 제공된 학력·경력·프로젝트 정보에서만 가져왔다.
 */

export const skillCategories: SkillCategory[] = [
  { id: 'ai-ml', name: 'Artificial Intelligence & Machine Learning', ko: '인공지능·머신러닝', description: '인공지능 및 머신러닝 연구 역량', color: '#D9653B' },
  { id: 'math-stats', name: 'Mathematics & Statistics', ko: '수학·통계', description: '인공지능 및 경제학 연구의 수학적·통계적 기반', color: '#7A6FA8' },
  { id: 'data-science', name: 'Data Science & Analytics', ko: '데이터 과학', description: '데이터 수집, 분석, 가공 및 시각화 역량', color: '#3F7CAC' },
  { id: 'business', name: 'Business & Management Consulting', ko: '경영 컨설팅', description: '기업 컨설팅 및 경영 문제 해결 역량', color: '#1B2433' },
  { id: 'frontend', name: 'Frontend & Web Development', ko: '프론트엔드', description: '웹 서비스 및 사용자 인터페이스 개발 역량', color: '#2E8B8B' },
  { id: 'backend', name: 'Backend, Database & Cloud', ko: '백엔드·클라우드', description: '서버, 데이터베이스 및 서비스 배포 역량', color: '#5F6876' },
  { id: 'ai-engineering', name: 'AI Engineering & Automation', ko: 'AI 엔지니어링', description: '인공지능 기반 서비스 개발 및 업무 자동화 역량', color: '#4F8B73' },
  { id: 'research-education', name: 'Research, Education & Communication', ko: '연구·교육', description: '연구, 교육 및 전문적인 의사소통 역량', color: '#A9843A' },
  { id: 'research-interests', name: 'Research Interests', ko: '연구 관심 분야', description: '앞으로 연구하고자 하는 관심 분야 (숙련도·성과 표시 없음)', color: '#8A94A3' },
]

type Row = {
  id: string
  name: string
  level: number | null
  icon: string
  application: string
  description?: string
  evidence?: string[]
  relatedProjects?: string[]
  relatedSkills?: string[]
  status?: SkillStatus
}

let order = 100
function group(category: string, status: SkillStatus, rows: Row[]): Skill[] {
  return rows.map((r) => ({
    id: r.id,
    icon: r.icon,
    name: r.name,
    level: r.level,
    category,
    description: r.description ?? r.application,
    application: r.application,
    evidence: r.evidence ?? [],
    relatedProjects: r.relatedProjects ?? [],
    ...(r.relatedSkills ? { relatedSkills: r.relatedSkills } : {}),
    showInHome: false,
    featured: false,
    displayOrder: order++,
    assessmentType: r.level === null ? 'not-evaluated' : 'self-assessed',
    status: r.status ?? status,
    updatedAt: null,
  }))
}

const ESG = 'p-esg'
const ERP = 'p-erp'
const SKIN = 'p-skin'
const FORECAST = 'p-forecast'
const EDU = 'p-edu'

const all: Skill[] = [
  ...group('ai-ml', 'research', [
    { id: 'machine-learning', name: 'Machine Learning', level: 90, icon: 'lucide:brain', application: '머신러닝 모델 연구 및 예측', description: '전통 통계모형과 비교 가능한 머신러닝 예측모형을 설계하고 검증합니다.', evidence: ['전통적인 통계모형과 머신러닝 예측모형 비교 연구', '대학 인공지능·빅데이터 강의와 Python 머신러닝 실습 교육'], relatedProjects: [FORECAST, EDU] },
    { id: 'deep-learning', name: 'Deep Learning', level: 85, icon: 'lucide:layers', application: '신경망 기반 예측 및 분류', evidence: ['딥러닝 기반 시계열 예측모형 비교 연구', '이미지 기반 피부 상태 분류 연구'], relatedProjects: [FORECAST, SKIN, EDU] },
    { id: 'time-series-forecasting', name: 'Time Series Forecasting', level: 95, icon: 'lucide:chart-line', application: '거시경제 및 산업지표 예측', description: '통계모형, 머신러닝 및 LLM 기반 시계열 예측 연구', evidence: ['TimeLLM·TimeGPT 기반 시계열 예측 연구', '전통적 통계모형과 머신러닝 예측모형 비교', 'Rolling Window 기반 다중 예측 시계 성능 평가'], relatedProjects: [FORECAST] },
    { id: 'large-language-models', name: 'Large Language Models', level: 85, icon: 'lucide:messages-square', application: 'LLM 기반 예측 및 서비스 개발', evidence: ['GPT-2, BERT, LLaMA 기반 시계열 예측 연구', 'ESG Genius의 LLM 기반 ESG 문서 분석'], relatedProjects: [ESG, FORECAST] },
    { id: 'transformer', name: 'Transformer', level: 85, icon: 'lucide:boxes', application: 'Attention 기반 모델 연구', evidence: ['Transformer 계열(GPT-2, BERT, LLaMA) 기반 시계열 예측 연구'], relatedProjects: [FORECAST] },
    { id: 'rag', name: 'RAG', level: 80, icon: 'lucide:file-search', application: '기업 문서 기반 AI 시스템', evidence: ['LLM·RAG·Fine-Tuning 활용 교육'], relatedProjects: [EDU], status: 'professional' },
    { id: 'fine-tuning', name: 'Fine-Tuning', level: 75, icon: 'lucide:gauge', application: '사전학습 모델 최적화', evidence: ['피부 이미지 분석을 위한 사전학습 모델 활용 연구'], relatedProjects: [SKIN] },
    { id: 'multimodal-ai', name: 'Multimodal AI', level: 80, icon: 'lucide:scan-search', application: '이미지·문서·데이터 분석', evidence: ['ESG Genius의 멀티모달 문서 및 이미지 분석', 'DINOv3 및 멀티모달 AI 활용 피부 분석 연구'], relatedProjects: [ESG, SKIN] },
    { id: 'computer-vision', name: 'Computer Vision', level: 75, icon: 'lucide:eye', application: '이미지 분석 및 피부 상태 분류', evidence: ['이미지 기반 피부 상태 분석 및 분류 연구'], relatedProjects: [SKIN] },
    { id: 'ai-agent', name: 'AI Agent', level: 75, icon: 'lucide:bot', application: '지능형 업무 자동화', evidence: ['AI-Powered ERP의 관리자 승인 기반 AI 업무 지원 설계'], relatedProjects: [ERP], status: 'professional' },
    { id: 'dinov3', name: 'DINOv3', level: null, icon: 'lucide:microscope', application: '자기지도학습 비전 모델 기반 피부 분석', evidence: ['DINOv3 활용 피부 상태 분석 연구'], relatedProjects: [SKIN] },
    { id: 'timellm', name: 'TimeLLM', level: null, icon: 'lucide:trending-up', application: 'LLM 기반 시계열 예측', evidence: ['TimeLLM 기반 경제·산업지표 예측 연구'], relatedProjects: [FORECAST] },
    { id: 'timegpt', name: 'TimeGPT', level: null, icon: 'lucide:trending-up', application: '사전학습 시계열 파운데이션 모델', evidence: ['TimeGPT 기반 예측 성능 비교 연구'], relatedProjects: [FORECAST] },
  ]),
  ...group('math-stats', 'research', [
    { id: 'econometrics', name: 'Econometrics', level: 90, icon: 'lucide:landmark', application: '계량경제학 및 실증분석', evidence: ['부경대학교 경제학 박사', '거시경제 및 산업지표 예측 연구'], relatedProjects: [FORECAST] },
    { id: 'statistics', name: 'Statistics', level: 90, icon: 'lucide:sigma', application: '통계적 추론 및 모델 검증', evidence: ['예측모형의 통계적 성능 비교', '대학 빅데이터·통계 기반 강의'], relatedProjects: [FORECAST, EDU] },
    { id: 'regression-analysis', name: 'Regression Analysis', level: 95, icon: 'lucide:trending-up', application: '회귀분석 및 예측모형' },
    { id: 'linear-algebra', name: 'Linear Algebra', level: 80, icon: 'lucide:table', application: '행렬 연산 및 머신러닝', evidence: ['비전공자를 위한 AI 기초수학 교육'], relatedProjects: [EDU] },
    { id: 'calculus', name: 'Calculus', level: 80, icon: 'lucide:infinity', application: '미분 및 모델 학습 원리', evidence: ['비전공자를 위한 AI 기초수학 교육'], relatedProjects: [EDU] },
    { id: 'probability-theory', name: 'Probability Theory', level: 85, icon: 'lucide:dices', application: '확률적 모델 및 불확실성 분석' },
    { id: 'optimization', name: 'Optimization', level: 80, icon: 'lucide:target', application: '손실함수 및 모델 최적화' },
    { id: 'experimental-design', name: 'Experimental Design', level: 85, icon: 'lucide:flask-conical', application: '모델 비교 및 성능 평가', evidence: ['다중 예측 시계 및 Rolling Window 기반 성능 평가 설계'], relatedProjects: [FORECAST] },
  ]),
  ...group('data-science', 'professional', [
    { id: 'python', name: 'Python', level: 90, icon: 'si:python', application: '데이터 분석 및 AI 개발', evidence: ['시계열 예측 연구 구현', 'Python 및 머신러닝 실습 교육'], relatedProjects: [FORECAST, EDU] },
    { id: 'pandas', name: 'Pandas', level: 90, icon: 'si:pandas', application: '데이터 가공 및 전처리' },
    { id: 'numpy', name: 'NumPy', level: 85, icon: 'si:numpy', application: '수치 연산 및 행렬 처리' },
    { id: 'scikit-learn', name: 'Scikit-learn', level: 90, icon: 'si:scikitlearn', application: '머신러닝 모델 구축' },
    { id: 'pytorch', name: 'PyTorch', level: 80, icon: 'si:pytorch', application: '딥러닝 모델 구현 및 연구', relatedProjects: [SKIN] },
    { id: 'hugging-face', name: 'Hugging Face', level: 75, icon: 'si:huggingface', application: '사전학습 모델 활용', relatedProjects: [SKIN] },
    { id: 'matplotlib', name: 'Matplotlib', level: 85, icon: 'lucide:chart-column', application: '데이터 시각화' },
    { id: 'sql', name: 'SQL', level: 75, icon: 'lucide:database', application: '데이터베이스 조회 및 분석' },
    { id: 'web-scraping', name: 'Web Scraping', level: 80, icon: 'lucide:globe', application: '웹 기반 데이터 수집' },
    { id: 'google-colab', name: 'Google Colab', level: 90, icon: 'si:googlecolab', application: 'AI 연구 및 실습 환경', evidence: ['대학 AI 실습 교육 환경'], relatedProjects: [EDU] },
  ]),
  ...group('business', 'professional', [
    { id: 'management-consulting', name: 'Management Consulting', level: 95, icon: 'lucide:briefcase-business', application: '기업 컨설팅 및 업무 프로세스 개선', description: '기업 경영진단, 경영전략 및 경영 문제 해결', evidence: ['경영지도사(Certified Management Consultant)', '7년 이상 기업 컨설팅 경력', '온플러스(주) 컨설팅 팀장'], relatedProjects: [ESG, ERP] },
    { id: 'business-strategy', name: 'Business Strategy', level: 90, icon: 'lucide:route', application: '기업 성장 및 경영전략', evidence: ['경영학 석사(MBA)', '기업 경영진단 및 경영전략 수립'] },
    { id: 'ax-dx-consulting', name: 'AX/DX Consulting', level: 85, icon: 'lucide:sparkles', application: 'AI 및 디지털 전환', description: '경영 문제를 AI와 소프트웨어로 풀 수 있도록 진단하고 설계합니다.', evidence: ['반복 문서 업무를 AI로 푸는 ESG Genius 설계', '제조 업무 흐름에 AI 업무 지원을 연결한 AI-Powered ERP 설계'], relatedProjects: [ESG, ERP] },
    { id: 'esg-consulting', name: 'ESG Consulting', level: 95, icon: 'lucide:leaf', application: 'ESG 평가 및 지속가능경영', evidence: ['ESG 및 지속가능경영 컨설팅'], relatedProjects: [ESG] },
    { id: 'market-research', name: 'Market Research', level: 95, icon: 'lucide:search', application: '국내외 시장 및 산업 조사', evidence: ['사업 및 해외시장 분석'] },
    { id: 'business-process-analysis', name: 'Business Process Analysis', level: 90, icon: 'lucide:list-checks', application: '업무 프로세스 분석 및 개선', evidence: ['제조기업 업무 프로세스 개선', '수주·소재발주·가공·입고·출하 프로세스 연계 설계'], relatedProjects: [ERP] },
    { id: 'international-business', name: 'International Business', level: 90, icon: 'lucide:globe', application: '해외시장 진출 및 무역', evidence: ['무역학 학사'] },
    { id: 'economic-analysis', name: 'Economic Analysis', level: 90, icon: 'lucide:scale', application: '경제환경 및 산업 분석', evidence: ['부경대학교 경제학 박사'] },
    { id: 'sustainability-reporting', name: 'Sustainability Reporting', level: 90, icon: 'lucide:file-text', application: 'GRI 기반 지속가능경영보고서' },
    { id: 'risk-management', name: 'Risk Management', level: 85, icon: 'lucide:shield-check', application: '기업 및 사업 위험 분석' },
    { id: 'k-esg-assessment', name: 'K-ESG Assessment', level: null, icon: 'lucide:ruler', application: 'K-ESG 가이드라인 기반 평가', evidence: ['K-ESG 평가 자동화 개발'], relatedProjects: [ESG] },
  ]),
  ...group('frontend', 'professional', [
    { id: 'html', name: 'HTML', level: 80, icon: 'si:html5', application: '웹페이지 구조 설계' },
    { id: 'css', name: 'CSS', level: 75, icon: 'si:css', application: '웹 디자인 및 스타일링' },
    { id: 'javascript', name: 'JavaScript', level: 75, icon: 'si:javascript', application: '웹 서비스 기능 구현' },
    { id: 'typescript', name: 'TypeScript', level: 70, icon: 'si:typescript', application: '타입 기반 웹 개발' },
    { id: 'react', name: 'React', level: 75, icon: 'si:react', application: '컴포넌트 기반 UI 개발' },
    { id: 'nextjs', name: 'Next.js', level: 80, icon: 'si:nextdotjs', application: '풀스택 웹 애플리케이션', relatedProjects: [ESG, ERP] },
    { id: 'tailwind-css', name: 'Tailwind CSS', level: 75, icon: 'si:tailwindcss', application: '반응형 웹 디자인' },
    { id: 'material-ui', name: 'Material UI', level: 70, icon: 'si:mui', application: 'UI 컴포넌트 구현' },
    { id: 'responsive-web-design', name: 'Responsive Web Design', level: 75, icon: 'lucide:shapes', application: '모바일 및 데스크톱 최적화' },
  ]),
  ...group('backend', 'professional', [
    { id: 'supabase', name: 'Supabase', level: 80, icon: 'si:supabase', application: '데이터베이스 및 사용자 인증', relatedProjects: [ESG, ERP] },
    { id: 'postgresql', name: 'PostgreSQL', level: 70, icon: 'si:postgresql', application: '관계형 데이터베이스' },
    { id: 'rest-api', name: 'REST API', level: 80, icon: 'lucide:plug', application: '외부 서비스 및 데이터 연동', relatedProjects: [ERP] },
    { id: 'nodejs', name: 'Node.js', level: 70, icon: 'si:nodedotjs', application: '서버 기반 웹 서비스' },
    { id: 'git', name: 'Git', level: 75, icon: 'si:git', application: '소스코드 버전 관리' },
    { id: 'github', name: 'GitHub', level: 80, icon: 'si:github', application: '프로젝트 및 코드 관리' },
    { id: 'vercel', name: 'Vercel', level: 85, icon: 'si:vercel', application: '웹 서비스 배포' },
    { id: 'docker', name: 'Docker', level: 60, icon: 'si:docker', application: '컨테이너 기반 개발 환경', status: 'learning' },
  ]),
  ...group('ai-engineering', 'professional', [
    { id: 'ai-solution-development', name: 'AI Solution Development', level: null, icon: 'lucide:cpu', application: '기업 업무에 맞춘 AI 서비스 설계·구현', description: 'LLM, 멀티모달 AI, 문서 분석, 업무 자동화를 묶어 실제 업무에 쓰이는 서비스로 만드는 종합 역량입니다. 별도 수치 대신 세부 기술과 프로젝트로 보여 줍니다.', evidence: ['ESG Genius — AI 기반 ESG 평가 플랫폼', 'AI-Powered ERP — 관리자 승인 기반 AI 업무 지원', 'AI Skin Analysis — 이미지 기반 피부 분석 연구'], relatedProjects: [ESG, ERP, SKIN], relatedSkills: ['large-language-models', 'multimodal-ai', 'document-intelligence', 'structured-data-extraction', 'prompt-engineering', 'workflow-automation', 'human-in-the-loop', 'nextjs', 'supabase'] },
    { id: 'openai-api', name: 'OpenAI API', level: 85, icon: 'lucide:sparkles', application: 'LLM 기반 서비스 개발', relatedProjects: [ESG] },
    { id: 'gemini-api', name: 'Gemini API', level: 85, icon: 'si:googlegemini', application: '멀티모달 데이터 분석', relatedProjects: [ESG] },
    { id: 'anthropic-api', name: 'Anthropic API', level: 75, icon: 'si:anthropic', application: 'AI 서비스 및 문서 분석' },
    { id: 'prompt-engineering', name: 'Prompt Engineering', level: 90, icon: 'lucide:terminal', application: 'AI 응답 및 업무 처리 최적화', relatedProjects: [ESG] },
    { id: 'mcp', name: 'MCP', level: 70, icon: 'si:modelcontextprotocol', application: 'AI와 외부 도구 연동' },
    { id: 'claude-code', name: 'Claude Code', level: 85, icon: 'si:claude', application: 'AI 기반 소프트웨어 개발' },
    { id: 'openai-codex', name: 'OpenAI Codex', level: 85, icon: 'lucide:code', application: '코드 생성 및 개발 지원' },
    { id: 'document-intelligence', name: 'Document Intelligence', level: 85, icon: 'lucide:file-search', application: '기업 문서 자동 분석', evidence: ['기업 ESG 관련 문서 자동 분석', 'AI 기반 발주서 분석'], relatedProjects: [ESG, ERP] },
    { id: 'workflow-automation', name: 'Workflow Automation', level: 85, icon: 'lucide:workflow', application: '반복 업무 자동화', evidence: ['재고관리 자동화 및 업무 문서 자동 생성', '수주부터 출하까지 업무 흐름 연계'], relatedProjects: [ERP] },
    { id: 'structured-data-extraction', name: 'Structured Data Extraction', level: 85, icon: 'lucide:table', application: '비정형 데이터 구조화', evidence: ['평가 근거 추적 및 데이터 구조화'], relatedProjects: [ESG] },
    { id: 'ai-evaluation', name: 'AI Evaluation', level: 85, icon: 'lucide:gauge', application: 'AI 응답 및 모델 성능 검증' },
    { id: 'human-in-the-loop', name: 'Human-in-the-Loop', level: 85, icon: 'lucide:user-check', application: '관리자 승인 기반 AI 시스템', evidence: ['관리자 승인 기반 AI 업무 지원 설계'], relatedProjects: [ERP] },
  ]),
  ...group('research-education', 'professional', [
    { id: 'academic-research', name: 'Academic Research', level: 90, icon: 'lucide:microscope', application: '인공지능 및 경제학 연구', evidence: ['AI·머신러닝 연구논문 200편 이상 학습·검토 (게재 실적 아님)'], relatedProjects: [FORECAST], status: 'research' },
    { id: 'research-methodology', name: 'Research Methodology', level: 90, icon: 'lucide:flask-conical', application: '연구 설계 및 실증분석', status: 'research' },
    { id: 'literature-review', name: 'Literature Review', level: 90, icon: 'lucide:book-open', application: '학술논문 및 기술 동향 분석', evidence: ['AI·머신러닝·컴퓨터과학 전문서적 40권 이상 학습'], status: 'research' },
    { id: 'technical-writing', name: 'Technical Writing', level: 90, icon: 'lucide:pen-line', application: '연구보고서 및 기술문서 작성' },
    { id: 'university-education', name: 'University Education', level: 85, icon: 'lucide:graduation-cap', application: '대학 인공지능 및 데이터 교육', evidence: ['동명대학교 SW학부 산학교수', '경성대학교 화장품학과 겸임교수'], relatedProjects: [EDU] },
    { id: 'technical-communication', name: 'Technical Communication', level: 90, icon: 'lucide:messages-square', application: '복잡한 기술의 실무적 설명', evidence: ['비전공자를 위한 AI 교육', '기업 실무자 대상 기술 설명 및 컨설팅'], relatedProjects: [EDU] },
    { id: 'business-presentation', name: 'Business Presentation', level: 90, icon: 'lucide:presentation', application: '기업 컨설팅 및 발표' },
    { id: 'problem-solving', name: 'Problem Solving', level: 90, icon: 'lucide:lightbulb', application: '연구 및 산업 현장 문제 해결' },
  ]),
  ...group('research-interests', 'interest', [
    { id: 'ai-safety', name: 'AI Safety', level: null, icon: 'lucide:shield-check', application: '안전한 인공지능 활용을 위한 연구 관심 분야' },
    { id: 'ai-control', name: 'AI Control', level: null, icon: 'lucide:sliders-horizontal', application: '인간의 통제 가능성을 유지하는 AI 연구 관심 분야' },
    { id: 'safe-rl', name: 'Safe Reinforcement Learning', level: null, icon: 'lucide:route', application: '제약 조건을 지키는 강화학습 연구 관심 분야' },
    { id: 'trustworthy-ai', name: 'Trustworthy AI', level: null, icon: 'lucide:badge-check', application: '신뢰할 수 있는 AI 연구 관심 분야' },
    { id: 'responsible-ai', name: 'Responsible AI', level: null, icon: 'lucide:scale', application: '책임 있는 AI 활용 연구 관심 분야' },
    { id: 'autonomous-systems', name: 'Autonomous Systems', level: null, icon: 'lucide:bot', application: '자율 시스템 연구 관심 분야' },
    { id: 'ai-alignment', name: 'AI Alignment', level: null, icon: 'lucide:target', application: '인간의 의도와 가치에 정렬된 AI 연구 관심 분야' },
    { id: 'robust-ml', name: 'Robust Machine Learning', level: null, icon: 'lucide:shield', application: '분포 변화와 공격에 강건한 머신러닝 연구 관심 분야' },
  ]),
]

/** 홈 대표 스킬 9개 — 경영·경제·AI·데이터·소프트웨어·자동화가 고르게 보이도록 이 순서로 둔다 */
const FEATURED = [
  'management-consulting',
  'ax-dx-consulting',
  'econometrics',
  'machine-learning',
  'time-series-forecasting',
  'large-language-models',
  'python',
  'ai-solution-development',
  'workflow-automation',
]

export const skillsData: Skill[] = all.map((s) => {
  const rank = FEATURED.indexOf(s.id)
  return rank >= 0 ? { ...s, featured: true, showInHome: true, displayOrder: rank + 1 } : s
})

export const skillSettings: SkillSettings = {
  homeLimit: 9,
  levelDisplay: 'both',
  network: {
    center: 'AX/DX Consultant',
    nodes: [
      { id: 'business', label: 'Business & Strategy', ko: '경영·전략', description: '기업의 문제를 정의하고 해결 방향을 세웁니다.', categoryIds: ['business'], skillIds: [] },
      { id: 'economics', label: 'Economics', ko: '경제', description: '산업과 시장을 데이터와 계량경제로 읽습니다.', categoryIds: [], skillIds: ['econometrics', 'economic-analysis', 'regression-analysis', 'time-series-forecasting', 'international-business', 'market-research'] },
      { id: 'math', label: 'Mathematics & Statistics', ko: '수학·통계', description: '모델의 원리를 이해하고 결과를 검증하는 기반입니다.', categoryIds: ['math-stats'], skillIds: [] },
      { id: 'ai', label: 'Artificial Intelligence', ko: '인공지능', description: '예측과 분류, 언어·이미지 이해를 연구합니다.', categoryIds: ['ai-ml'], skillIds: [] },
      { id: 'data', label: 'Data Science', ko: '데이터 과학', description: '데이터를 모으고 다듬어 분석 가능한 형태로 만듭니다.', categoryIds: ['data-science'], skillIds: [] },
      { id: 'software', label: 'Software Engineering', ko: '소프트웨어', description: '해결책을 실제로 쓰이는 웹 서비스로 구현합니다.', categoryIds: ['frontend', 'backend'], skillIds: [] },
      { id: 'automation', label: 'Automation', ko: 'AI 자동화', description: 'AI로 반복 업무를 줄이고 사람의 결정을 돕습니다.', categoryIds: ['ai-engineering'], skillIds: [] },
      { id: 'research', label: 'Research & Education', ko: '연구·교육', description: '연구하고, 배운 것을 현장의 언어로 전달합니다.', categoryIds: ['research-education'], skillIds: [] },
    ],
    links: [
      ['business', 'economics'],
      ['economics', 'math'],
      ['math', 'ai'],
      ['ai', 'data'],
      ['data', 'software'],
      ['software', 'automation'],
      ['automation', 'business'],
      ['research', 'ai'],
      ['research', 'economics'],
    ],
  },
}
