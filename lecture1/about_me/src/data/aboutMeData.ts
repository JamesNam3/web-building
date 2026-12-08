import { skillCategories, skillSettings, skillsData } from './skillsData'
import type { AboutMeData, Section, SkillsSectionData } from './types'

/**
 * 초기 데이터 (편집 전 기본값).
 * 본인이 제공한 학력·경력·연구·개발 정보만 담았다. 확인되지 않은 성과 수치, 사용자 수,
 * 매출, 상용화 실적은 넣지 않는다. 이메일 도메인은 정해지면 편집 모드에서 입력한다.
 */
export const DATA_VERSION = 2

/** 핵심 기술 및 전문 역량 섹션 (버전 1 데이터에는 없어서 storage 에서 끼워 넣는다) */
export const skillsSection: SkillsSectionData = {
  id: 'skills',
  kind: 'skills',
  title: '핵심 기술 및 전문 역량',
  heading: 'Skills & Expertise',
  showInHome: true,
  content:
    '경영과 경제를 이해하고, 데이터를 분석하며, 인공지능을 연구하고, 소프트웨어로 해결책을 구현합니다. 각 기술은 실제 연구·컨설팅·개발 활동과 연결해서 보여 드립니다.',
}

export const aboutMeData: AboutMeData = {
  version: DATA_VERSION,
  basicInfo: {
    name: '남성휘',
    englishName: 'James Nam',
    tagline: '경영을 이해하고, 기술을 연구하며, 현장의 변화를 설계합니다.',
    roles: ['AX/DX Consultant', 'AI Researcher', 'AI Solution Developer', 'Educator'],
    education: ['무역학 학사', '경영학 석사(MBA)', '부경대학교 경제학 박사'],
    major: 'Applied Economics, Artificial Intelligence & Time Series Forecasting',
    researchAreas: [
      'Artificial Intelligence',
      'Machine Learning & Deep Learning',
      'Time Series Forecasting',
      'Large Language Models',
      'Applied Economics',
      'AI Safety & Control',
    ],
    experience: '15년 실무 경력 · 7년 이상 컨설팅 경력',
    qualifications: ['경영지도사(Certified Management Consultant)'],
    affiliations: ['온플러스(주) 컨설팅 팀장', '동명대학교 SW학부 산학교수', '경성대학교 화장품학과 겸임교수'],
    photo: '',
    email: '',
    emailUser: 'namseonghwe',
    linkedin: 'https://kr.linkedin.com/in/james-nam-4784491b0',
    metrics: [
      {
        id: 'm-career',
        label: '실무 경력',
        value: '15+',
        note: '전체 실무 경력 연수입니다. 컨설팅, 연구, 교육, 개발 경력을 모두 포함합니다.',
        caption: 'Years',
      },
      {
        id: 'm-consulting',
        label: '컨설팅 경력',
        value: '7+',
        note: '기업 컨설팅을 수행한 경력 연수입니다.',
        caption: 'Years',
      },
      {
        id: 'm-papers',
        label: '연구논문 학습·검토',
        value: '200+',
        note: '학습하고 검토한 AI·머신러닝 관련 연구논문 수입니다. 논문 게재(출판) 실적이 아닙니다.',
        caption: 'Papers read · 게재 실적 아님',
      },
      {
        id: 'm-books',
        label: '전문서적 학습',
        value: '40+',
        note: '학습한 인공지능·머신러닝·컴퓨터과학 분야 전문서적 수입니다. 저서 수가 아닙니다.',
        caption: 'Books studied',
      },
    ],
  },

  domains: [
    {
      id: 'business',
      label: 'Business',
      ko: '경영',
      description: '기업이 어떻게 움직이는지 이해하는 출발점입니다. 경영진단과 전략 수립의 기반이 됩니다.',
      career: ['무역학 학사', '경영학 석사(MBA)', '경영지도사(Certified Management Consultant)'],
      research: ['기업 경영진단 및 경영전략', '사업 및 해외시장 분석', 'ESG 및 지속가능경영'],
    },
    {
      id: 'economics',
      label: 'Economics',
      ko: '경제',
      description: '산업과 시장을 데이터로 읽는 관점입니다. 계량경제와 시계열 분석으로 예측 연구로 이어집니다.',
      career: ['부경대학교 경제학 박사'],
      research: ['Applied Economics', '통계분석 및 계량경제학', '거시경제 및 산업지표 예측'],
    },
    {
      id: 'ai',
      label: 'AI Research',
      ko: '인공지능',
      description: '모델의 수학적·통계적 원리를 이해하고, 가능성과 한계를 구분하는 연구 역량입니다.',
      career: ['AI·머신러닝 연구논문 200편 이상 학습·검토 (게재 실적 아님)', 'AI·머신러닝·컴퓨터과학 전문서적 40권 이상 학습'],
      research: [
        'Machine Learning & Deep Learning',
        'Time Series Forecasting',
        'Large Language Models (TimeLLM, TimeGPT)',
        'AI Safety & Control',
      ],
    },
    {
      id: 'software',
      label: 'Software',
      ko: '소프트웨어 개발',
      description: '분석과 설계에서 멈추지 않고, 실제 업무에 쓰이는 시스템을 직접 구현합니다.',
      career: ['ESG Genius, AI-Powered ERP 등 AI 솔루션 개발'],
      research: ['LLM API · RAG · AI Agent', 'Python · TypeScript · React · Next.js', 'Supabase · PostgreSQL · Vercel'],
    },
    {
      id: 'consulting',
      label: 'Consulting',
      ko: '컨설팅',
      description: '경영 문제를 정의하고 해결책을 현장에 정착시키는 일입니다. 모든 영역이 여기서 하나로 모입니다.',
      career: ['온플러스(주) 컨설팅 팀장', '7년 이상 기업 컨설팅 경력', '경영지도사'],
      research: ['제조기업 업무 프로세스 개선', 'ESG 및 지속가능경영 컨설팅', '데이터 기반 의사결정 지원'],
    },
    {
      id: 'education',
      label: 'Education',
      ko: '교육',
      description: '복잡한 기술을 실무자와 학생이 이해할 수 있는 언어로 옮기는 일입니다.',
      career: ['동명대학교 SW학부 산학교수', '경성대학교 화장품학과 겸임교수'],
      research: ['대학 인공지능 및 빅데이터 교육', '비전공자를 위한 AI 기초수학', 'LLM · RAG · Fine-Tuning 활용 교육'],
    },
  ],

  domainLinks: [
    { from: 'business', to: 'economics', label: '산업·시장 분석' },
    { from: 'economics', to: 'ai', label: '시계열 예측' },
    { from: 'ai', to: 'software', label: 'AI 솔루션' },
    { from: 'software', to: 'consulting', label: '업무 자동화' },
    { from: 'consulting', to: 'business', label: '경영진단' },
    { from: 'education', to: 'ai', label: 'AI 교육' },
    { from: 'education', to: 'consulting', label: '기술 전달' },
  ],

  sections: [
    {
      id: 'career-story',
      kind: 'story',
      title: 'AX 커리어 스토리',
      heading: 'From Business to Artificial Intelligence',
      showInHome: true,
      content: [
        '무역학, 경영학, 경제학을 공부하며 기업과 산업이 움직이는 원리를 이해해 왔습니다. 기업 컨설팅을 수행하는 과정에서 반복적인 문서 작성, 비효율적인 데이터 관리, 경험에 의존하는 의사결정 등 다양한 경영 문제를 접했습니다.',
        '이러한 문제를 보다 근본적으로 해결하기 위해 인공지능, 머신러닝, 딥러닝 및 소프트웨어 개발을 지속적으로 연구해 왔습니다. 특히 경제 및 산업 데이터를 활용한 시계열 예측, 대규모 언어모델 기반 예측 기술, 기업 업무에 적용할 수 있는 인공지능 시스템에 관심을 가지고 연구와 개발을 수행하고 있습니다.',
        '현재는 기업의 경영 문제를 분석하는 데 그치지 않고, 인공지능과 소프트웨어 기술을 활용하여 실질적인 해결책을 설계하고 구현하는 데 집중하고 있습니다.',
        '기업 컨설팅, 학술 연구, 소프트웨어 개발, 대학 교육을 연결하여 인공지능이 실제 산업 현장에서 가치를 창출할 수 있도록 하는 것이 제가 추구하는 AX/DX의 방향입니다.',
      ].join('\n\n'),
      items: [
        {
          id: 't-trade',
          label: 'Business & International Trade',
          title: '무역학 학사',
          description: '무역학을 공부하며 기업과 시장, 산업이 연결되는 구조를 이해했습니다.',
          tags: ['International Trade', 'Global Market'],
          domain: 'business',
        },
        {
          id: 't-mba',
          label: 'MBA',
          title: '경영학 석사(MBA)',
          description: '경영학을 공부하며 기업의 경영과 의사결정이 이루어지는 방식을 이해했습니다.',
          tags: ['Strategy', 'Management'],
          domain: 'business',
        },
        {
          id: 't-econ',
          label: 'Economics',
          title: '부경대학교 경제학 박사',
          description: '경제 및 산업 데이터를 통계와 계량경제로 분석하는 연구자의 관점을 갖추었습니다.',
          tags: ['Applied Economics', 'Econometrics'],
          domain: 'economics',
        },
        {
          id: 't-consulting',
          label: 'Management Consulting',
          title: '경영지도사 · 기업 컨설팅',
          description:
            '7년 이상 기업 컨설팅을 수행하며 반복 문서 작업, 비효율적인 데이터 관리, 경험 의존적 의사결정 같은 현장의 문제를 직접 마주했습니다. 현재 온플러스(주) 컨설팅 팀장입니다.',
          tags: ['경영지도사', 'ESG', 'Process Improvement'],
          domain: 'consulting',
        },
        {
          id: 't-ai',
          label: 'AI Research',
          title: '인공지능 · 시계열 예측 연구',
          description:
            '현장 문제를 근본적으로 풀기 위해 머신러닝, 딥러닝, 대규모 언어모델을 연구합니다. 경제·산업 지표의 시계열 예측과 TimeLLM, TimeGPT 기반 예측에 집중하고 있습니다.',
          tags: ['ML & DL', 'Time Series', 'LLM'],
          domain: 'ai',
        },
        {
          id: 't-software',
          label: 'Software Development',
          title: 'AI 솔루션 개발',
          description:
            '연구 결과를 실제 업무에 쓰이는 시스템으로 옮깁니다. ESG Genius, AI-Powered ERP처럼 기업 업무에 맞춘 AI 서비스를 직접 개발하고 있습니다.',
          tags: ['LLM API', 'RAG', 'Full-Stack'],
          domain: 'software',
        },
        {
          id: 't-ax',
          label: 'AX/DX Consulting',
          title: '경영 × AI × 소프트웨어 × 교육',
          description:
            '컨설팅, 연구, 개발, 대학 교육(동명대학교 SW학부 산학교수, 경성대학교 화장품학과 겸임교수)을 하나로 연결해 AI가 현장에서 가치를 만들도록 설계합니다.',
          tags: ['AX', 'DX', 'Change Design'],
          domain: 'consulting',
        },
      ],
    },
    {
      id: 'expertise',
      kind: 'expertise',
      title: '핵심 전문 역량',
      heading: 'Core Expertise',
      showInHome: true,
      content:
        '숙련도를 근거 없는 점수로 표시하지 않습니다. 각 역량은 실제 연구와 프로젝트에서 어떻게 쓰였는지로 설명합니다.',
      items: [
        {
          id: 'e-business',
          title: 'Business & Strategy',
          summary: '경영진단과 전략 수립으로 기업이 풀어야 할 문제를 정의합니다.',
          skills: ['기업 경영진단 및 경영전략 수립', '사업 및 해외시장 분석', 'ESG 및 지속가능경영 컨설팅', '제조기업의 업무 프로세스 개선'],
          projectIds: ['p-esg', 'p-erp'],
          domain: 'business',
        },
        {
          id: 'e-economics',
          title: 'Economics & Data Analytics',
          summary: '경제·산업 데이터를 통계와 계량경제로 분석해 판단의 근거를 만듭니다.',
          skills: ['경제 및 산업 데이터 분석', '통계분석 및 계량경제학', '거시경제 및 산업지표 예측', '데이터 기반 의사결정'],
          projectIds: ['p-forecast'],
          domain: 'economics',
        },
        {
          id: 'e-ai',
          title: 'Artificial Intelligence & Research',
          summary: '모델의 원리를 이해하고 예측·분석 문제에 맞는 방법을 연구합니다.',
          skills: [
            '머신러닝 및 딥러닝',
            '시계열 예측',
            'LLM 기반 예측 모델',
            'TimeLLM 및 TimeGPT 연구',
            'AI Safety, AI Control 및 신뢰할 수 있는 인공지능에 대한 연구 관심',
          ],
          projectIds: ['p-forecast', 'p-skin'],
          domain: 'ai',
        },
        {
          id: 'e-solution',
          title: 'AI Solution Development',
          summary: 'LLM과 멀티모달 AI로 기업 문서와 업무를 처리하는 서비스를 만듭니다.',
          skills: [
            'LLM API 기반 서비스 개발',
            'RAG 및 AI Agent 활용',
            '멀티모달 문서 분석',
            '데이터 추출 및 구조화',
            '업무 자동화 및 AI 기반 의사결정 지원',
          ],
          projectIds: ['p-esg', 'p-erp', 'p-skin'],
          domain: 'software',
        },
        {
          id: 'e-fullstack',
          title: 'Full-Stack Development',
          summary: '설계한 해결책을 웹 서비스로 직접 구현하고 배포합니다.',
          skills: ['Python', 'JavaScript 및 TypeScript', 'React 및 Next.js', 'Supabase 및 PostgreSQL', 'GitHub 및 Vercel', 'API 연동 및 웹 서비스 개발'],
          projectIds: ['p-esg', 'p-erp'],
          domain: 'software',
        },
        {
          id: 'e-education',
          title: 'Education & Communication',
          summary: '복잡한 기술을 실무자가 이해할 수 있는 언어로 전달합니다.',
          skills: [
            '대학 인공지능 및 빅데이터 교육',
            '비전공자를 위한 AI 교육',
            '기업 실무자를 대상으로 한 기술 설명 및 컨설팅',
            '복잡한 기술을 실무자가 이해할 수 있는 언어로 전달',
          ],
          projectIds: ['p-edu'],
          domain: 'education',
        },
      ],
    },
    skillsSection,
    {
      id: 'principles',
      kind: 'principles',
      title: '일하는 원칙',
      heading: 'How I Work',
      showInHome: true,
      content: '네 가지 원칙은 실제 프로젝트에서 내린 판단에서 나왔습니다.',
      items: [
        {
          id: 'pr-problem',
          title: '문제부터, 기술은 나중에',
          english: 'Problem First, Technology Second',
          meaning:
            '기업의 문제와 업무 구조를 정확하게 이해한 후 적합한 기술을 선택합니다. 인공지능을 도입하는 것 자체보다 기업이 해결해야 할 문제와 창출할 수 있는 가치에 집중합니다.',
          example: '기업 ESG 평가 및 보고서 작성 과정의 반복적인 문서 검토 문제를 해결하기 위한 ESG Genius 개발.',
        },
        {
          id: 'pr-validate',
          title: '연구하고, 구현하고, 검증합니다',
          english: 'Research, Build & Validate',
          meaning:
            '기술의 원리와 이론적 배경을 이해하고, 실제 구현을 통해 가능성을 확인하며, 데이터와 실험을 통해 결과를 검증합니다.',
          example: '전통적인 통계모형, 머신러닝, 딥러닝 및 대규모 언어모델 기반 시계열 예측모형의 비교 연구.',
        },
        {
          id: 'pr-human',
          title: '쓰는 사람이 주인공입니다',
          english: 'Human-Centered AI',
          meaning:
            '아무리 뛰어난 기술이라도 실제 사용자가 이해하고 활용할 수 없다면 충분한 가치를 창출하기 어렵습니다. 사용자 편의성과 업무 적합성을 기술적 성능만큼 중요하게 생각합니다.',
          example: 'AI 기반 ERP 개발 과정에서 발주서 자동 분석, 재고관리 연동, 문서 자동 생성 및 관리자 승인 프로세스 설계.',
        },
        {
          id: 'pr-learning',
          title: '지속적으로 학습하고 연결합니다',
          english: 'Continuous Learning & Integration',
          meaning:
            '경영, 경제, 통계, 수학, 인공지능, 소프트웨어 개발을 개별적인 분야로 바라보지 않고 서로 연결하여 새로운 해결책을 만들어 냅니다.',
          example: '인공지능 및 머신러닝 관련 전문서적과 연구논문을 지속적으로 학습하고 연구, 대학 교육 및 기업 컨설팅에 적용.',
        },
      ],
    },
    {
      id: 'projects',
      kind: 'projects',
      title: '주요 연구 및 개발 활동',
      heading: 'Research & Development',
      showInHome: true,
      content: '카드를 누르면 개발 목적, 구현 기능, 기술 스택과 실제 화면을 볼 수 있습니다.',
      items: [
        {
          id: 'p-esg',
          title: 'ESG Genius',
          subtitle: 'AI-Powered ESG Assessment Platform',
          status: '개발 중',
          summary: '기업의 ESG 관련 문서를 AI로 분석해 K-ESG 평가 업무를 효율화합니다.',
          purpose:
            '기업 ESG 평가 및 보고서 작성 과정에서 반복되는 문서 검토 문제를 해결하기 위해 시작했습니다. 평가 근거를 추적할 수 있게 만들어 결과를 사람이 검증할 수 있도록 합니다.',
          features: [
            '기업의 ESG 관련 문서 자동 분석',
            'K-ESG 평가 자동화',
            '멀티모달 문서 및 이미지 분석',
            '평가 근거 추적 및 데이터 구조화',
            '기업의 ESG 평가 업무 효율화',
          ],
          techStack: ['LLM', 'Multimodal AI', 'Document Analysis', 'K-ESG'],
          links: [],
          images: [],
          domains: ['business', 'consulting', 'ai', 'software'],
        },
        {
          id: 'p-erp',
          title: 'AI-Powered ERP',
          subtitle: 'Intelligent Enterprise Resource Planning',
          status: '개발 중',
          summary: '수주부터 출하까지 이어지는 제조 업무 흐름에 AI 업무 지원을 연결합니다.',
          purpose:
            '발주서 분석, 재고관리, 문서 작성처럼 반복되는 제조 현장 업무를 AI가 돕되, 최종 결정은 관리자 승인으로 남기는 사람 중심의 업무 시스템을 설계합니다.',
          features: [
            'AI 기반 발주서 분석',
            '수주, 소재발주, 가공, 입고 및 출하 프로세스 연계',
            '재고관리 자동화',
            '업무 문서 자동 생성',
            '관리자 승인 기반 AI 업무 지원',
          ],
          techStack: ['LLM', 'Document Analysis', 'Workflow Automation', 'ERP'],
          links: [],
          images: [],
          domains: ['business', 'consulting', 'software'],
        },
        {
          id: 'p-skin',
          title: 'AI Skin Analysis',
          subtitle: 'AI-Based Skin Analysis & Personalized Cosmetics',
          status: '연구 중',
          summary: '이미지 기반 피부 상태 분석과 맞춤형 화장품 추천·배합 시스템을 연구합니다.',
          purpose: '피부 이미지를 AI로 분석해 상태를 분류하고, 그 결과를 맞춤형 화장품 추천과 배합으로 연결하는 방법을 연구합니다.',
          features: [
            '이미지 기반 피부 상태 분석',
            'DINOv3 및 멀티모달 AI 활용 연구',
            '피부 상태 분류 및 분석',
            '맞춤형 화장품 추천 및 배합 시스템 연구',
          ],
          techStack: ['DINOv3', 'Multimodal AI', 'Computer Vision'],
          links: [],
          images: [],
          domains: ['ai', 'software'],
        },
        {
          id: 'p-forecast',
          title: 'Economic Forecasting with AI',
          subtitle: 'Machine Learning & LLM-Based Time Series Forecasting',
          status: '연구 중',
          summary: '전통 통계모형부터 LLM 기반 모형까지 거시경제·산업지표 예측 성능을 비교합니다.',
          purpose:
            '전통적인 통계모형, 머신러닝, 딥러닝, 대규모 언어모델 기반 시계열 예측모형을 같은 조건에서 비교해 경제·산업 지표 예측에 적합한 방법을 검증합니다.',
          features: [
            '거시경제 및 산업지표 예측',
            '전통적인 통계모형과 머신러닝 예측모형 비교',
            'TimeLLM 및 TimeGPT 기반 예측 연구',
            'GPT-2, BERT, LLaMA 기반 시계열 예측 연구',
            '다중 예측 시계 및 Rolling Window 기반 성능 평가',
          ],
          techStack: ['TimeLLM', 'TimeGPT', 'GPT-2', 'BERT', 'LLaMA', 'Rolling Window'],
          links: [],
          images: [],
          domains: ['economics', 'ai'],
        },
        {
          id: 'p-edu',
          title: 'AI Education',
          subtitle: 'Artificial Intelligence & Data Science Education',
          status: '운영 중',
          summary: '대학과 현장에서 인공지능과 데이터 과학을 가르칩니다.',
          purpose: '전공자와 비전공자 모두가 인공지능의 원리를 이해하고 실제로 활용할 수 있도록 강의와 실습을 설계합니다.',
          features: [
            '대학 인공지능 및 빅데이터 강의',
            'Python 및 머신러닝 실습 교육',
            '비전공자를 위한 AI 기초수학 교육',
            'LLM, RAG, Fine-Tuning 및 AI 서비스 활용 교육',
          ],
          techStack: ['Python', 'Machine Learning', 'LLM', 'RAG', 'Fine-Tuning'],
          links: [],
          images: [],
          domains: ['education', 'ai'],
        },
      ],
    },
    {
      id: 'personal',
      kind: 'text',
      title: '개인적인 이야기',
      heading: 'Beyond My Profession',
      showInHome: false,
      content: [
        '새로운 기술을 학습하고 직접 구현하는 과정 자체를 좋아합니다. 인공지능과 머신러닝 관련 전문서적과 연구논문을 지속적으로 공부하며, 학습한 내용을 실제 연구와 소프트웨어 개발에 적용하고 있습니다.',
        '복잡한 기술과 개념을 다른 사람이 쉽게 이해할 수 있도록 설명하고 교육하는 일에도 관심이 많습니다. 대학 강의와 기업 컨설팅을 통해 지식이 실제 문제 해결로 연결되는 과정을 중요하게 생각합니다.',
        '인공지능의 발전 가능성뿐만 아니라 기술의 안전성, 신뢰성 및 인간의 통제 가능성에도 깊은 관심을 가지고 있습니다.',
        '개인적으로는 독서, 음악, 기타 연주 및 새로운 기술을 활용한 창작 활동을 즐깁니다.',
      ].join('\n\n'),
    },
    {
      id: 'growth',
      kind: 'growth',
      title: '성장 목표',
      heading: 'Building a Better Future with AI',
      showInHome: true,
      content: [
        '저의 목표는 기업의 경영과 산업 현장에 대한 이해를 바탕으로 인공지능을 실질적인 비즈니스 가치로 전환하는 AX/DX 전문가로 성장하는 것입니다.',
        '기업의 업무 프로세스를 분석하고 반복적인 업무를 자동화하며, 데이터 기반 의사결정과 인공지능 활용이 조직의 일상적인 업무 방식으로 정착할 수 있도록 기여하고 싶습니다.',
        '장기적으로는 인공지능의 성능과 활용 가능성을 높이는 것뿐만 아니라 인공지능을 안전하고 신뢰할 수 있게 활용하기 위한 AI Safety, AI Control 및 Responsible AI 분야의 연구를 지속하고자 합니다.',
        '궁극적으로 경영, 경제, 인공지능 및 소프트웨어 공학을 연결하여 기업과 사회가 기술의 발전을 효과적이고 안전하게 활용할 수 있도록 기여하는 전문가가 되는 것이 목표입니다.',
      ].join('\n\n'),
      items: [
        { id: 'g-short', stage: 'Short-Term', title: '업무 혁신과 AI 솔루션 구현', description: '기업의 실질적인 업무 혁신 및 AI 솔루션 구현' },
        { id: 'g-mid', stage: 'Mid-Term', title: '산업별 AX/DX 방법론', description: '산업별 AX/DX 방법론 및 인공지능 기반 업무 시스템 구축' },
        {
          id: 'g-long',
          stage: 'Long-Term',
          title: '신뢰할 수 있는 AI',
          description: 'AI Safety 및 AI Control 연구와 신뢰할 수 있는 인공지능 기술 발전에 기여',
        },
      ],
    },
  ],

  skillCategories,
  skills: skillsData,
  skillSettings,
}

/** 홈 화면 노출 대상(showInHome: true)인 섹션만 순서대로 반환한다. */
export function getHomeSections(data: Pick<AboutMeData, 'sections'> = aboutMeData): Section[] {
  return data.sections.filter((s) => s.showInHome)
}

export default aboutMeData
