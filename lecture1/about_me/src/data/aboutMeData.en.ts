import { DATA_VERSION } from './aboutMeData'
import { defaultCompetencies, defaultHomeSettings } from './homeData'
import { skillCategories, skillSettings, skillsData } from './skillsData'
import type { AboutMeData, Competency, Skill, SkillCategory, SkillSettings, SkillsSectionData } from './types'

/**
 * 영문 버전 초기 데이터 (#/en).
 * 한국어 기본 데이터(aboutMeData.ts)와 id·구조가 같고 문구만 영어다. 숫자·연결 관계는 한국어 데이터에서 그대로 가져온다.
 * 관리자가 #/en/admin 에서 저장하면 Supabase 문서 id 'en' 으로 따로 저장되고, 한국어 문서('main')와 섞이지 않는다.
 * 수치(15+, 200+ 등)와 사실 관계는 한국어 버전과 같게 유지한다. 새 성과·수치를 지어내지 않는다.
 */

const skillsSection: SkillsSectionData = {
  id: 'skills',
  kind: 'skills',
  title: 'Skills & Expertise',
  heading: 'Skills & Expertise',
  showInHome: true,
  displayOrder: 3,
  summary: '',
  content:
    'I understand business and economics, analyze data, research artificial intelligence, and build solutions in software. Each skill is shown together with the actual research, consulting and development work it was used in.',
}

/* ---------------- Skills ---------------- */

const CATEGORY_EN: Record<string, Pick<SkillCategory, 'ko' | 'description'>> = {
  'ai-ml': { ko: 'AI & ML', description: 'Research capability in artificial intelligence and machine learning' },
  'math-stats': { ko: 'Math & Statistics', description: 'Mathematical and statistical foundations for AI and economics research' },
  'data-science': { ko: 'Data Science', description: 'Collecting, processing, analyzing and visualizing data' },
  business: { ko: 'Consulting', description: 'Corporate consulting and business problem solving' },
  frontend: { ko: 'Frontend', description: 'Building web services and user interfaces' },
  backend: { ko: 'Backend & Cloud', description: 'Servers, databases and service deployment' },
  'ai-engineering': { ko: 'AI Engineering', description: 'Building AI-powered services and automating business workflows' },
  'research-education': { ko: 'Research & Education', description: 'Research, teaching and professional communication' },
  'research-interests': { ko: 'Research Interests', description: 'Areas I want to research next (no proficiency or results shown)' },
}

type SkillText = { application: string; description?: string; evidence?: string[] }

const SKILL_EN: Record<string, SkillText> = {
  'machine-learning': { application: 'Machine learning research and forecasting', description: 'Designing and validating machine learning forecasting models that can be compared with traditional statistical models.', evidence: ['Comparative study of traditional statistical models and machine learning forecasting models', 'University AI & big data courses and hands-on Python machine learning classes'] },
  'deep-learning': { application: 'Neural network forecasting and classification', evidence: ['Comparative study of deep learning time series forecasting models', 'Image-based skin condition classification research'] },
  'time-series-forecasting': { application: 'Macroeconomic and industry indicator forecasting', description: 'Time series forecasting research with statistical, machine learning and LLM-based models', evidence: ['Time series forecasting research with TimeLLM and TimeGPT', 'Comparison of traditional statistical and machine learning forecasting models', 'Multi-horizon performance evaluation with rolling windows'] },
  'large-language-models': { application: 'LLM-based forecasting and service development', evidence: ['Time series forecasting research with GPT-2, BERT and LLaMA', 'LLM-based ESG document analysis in ESG Genius'] },
  transformer: { application: 'Attention-based model research', evidence: ['Time series forecasting research with Transformer models (GPT-2, BERT, LLaMA)'] },
  rag: { application: 'AI systems grounded in company documents', evidence: ['Teaching LLM, RAG and fine-tuning in practice'] },
  'fine-tuning': { application: 'Adapting pretrained models', evidence: ['Research on pretrained models for skin image analysis'] },
  'multimodal-ai': { application: 'Image, document and data analysis', evidence: ['Multimodal document and image analysis in ESG Genius', 'Skin analysis research with DINOv3 and multimodal AI'] },
  'computer-vision': { application: 'Image analysis and skin condition classification', evidence: ['Image-based skin condition analysis and classification research'] },
  'ai-agent': { application: 'Intelligent workflow automation', evidence: ['Designing manager-approved AI work assistance for AI-Powered ERP'] },
  dinov3: { application: 'Skin analysis with a self-supervised vision model', evidence: ['Skin condition analysis research using DINOv3'] },
  timellm: { application: 'LLM-based time series forecasting', evidence: ['Economic and industry indicator forecasting research with TimeLLM'] },
  timegpt: { application: 'Pretrained time series foundation model', evidence: ['Forecasting performance comparison with TimeGPT'] },
  econometrics: { application: 'Econometrics and empirical analysis', evidence: ['Ph.D. in Economics, Pukyong National University', 'Macroeconomic and industry indicator forecasting research'] },
  statistics: { application: 'Statistical inference and model validation', evidence: ['Statistical comparison of forecasting model performance', 'University courses in big data and statistics'] },
  'regression-analysis': { application: 'Regression analysis and forecasting models' },
  'linear-algebra': { application: 'Matrix operations for machine learning', evidence: ['Teaching foundational math for AI to non-majors'] },
  calculus: { application: 'Derivatives and how models learn', evidence: ['Teaching foundational math for AI to non-majors'] },
  'probability-theory': { application: 'Probabilistic models and uncertainty analysis' },
  optimization: { application: 'Loss functions and model optimization' },
  'experimental-design': { application: 'Model comparison and performance evaluation', evidence: ['Designing multi-horizon, rolling-window performance evaluation'] },
  python: { application: 'Data analysis and AI development', evidence: ['Implementation of time series forecasting research', 'Hands-on Python and machine learning classes'] },
  pandas: { application: 'Data wrangling and preprocessing' },
  numpy: { application: 'Numerical computing and matrix operations' },
  'scikit-learn': { application: 'Building machine learning models' },
  pytorch: { application: 'Implementing and researching deep learning models' },
  'hugging-face': { application: 'Using pretrained models' },
  matplotlib: { application: 'Data visualization' },
  sql: { application: 'Database queries and analysis' },
  'web-scraping': { application: 'Web-based data collection' },
  'google-colab': { application: 'AI research and lab environment', evidence: ['Environment for university AI lab classes'] },
  'management-consulting': { application: 'Corporate consulting and process improvement', description: 'Business diagnosis, strategy and solving management problems', evidence: ['Certified Management Consultant (Korea)', '7+ years of corporate consulting', 'Consulting Team Lead, OnPlus Co., Ltd.'] },
  'business-strategy': { application: 'Corporate growth and business strategy', evidence: ['MBA', 'Business diagnosis and strategy development'] },
  'ax-dx-consulting': { application: 'AI and digital transformation', description: 'Diagnosing management problems and designing how AI and software can solve them.', evidence: ['Designed ESG Genius to solve repetitive document work with AI', 'Designed AI-Powered ERP to bring AI assistance into the manufacturing workflow'] },
  'esg-consulting': { application: 'ESG assessment and sustainability management', evidence: ['ESG and sustainability management consulting'] },
  'market-research': { application: 'Domestic and overseas market and industry research', evidence: ['Business and overseas market analysis'] },
  'business-process-analysis': { application: 'Analyzing and improving business processes', evidence: ['Process improvement for manufacturing companies', 'Connecting order intake, material purchasing, machining, receiving and shipping'] },
  'international-business': { application: 'Overseas market entry and trade', evidence: ['B.A. in International Trade'] },
  'economic-analysis': { application: 'Economic environment and industry analysis', evidence: ['Ph.D. in Economics, Pukyong National University'] },
  'sustainability-reporting': { application: 'GRI-based sustainability reports' },
  'risk-management': { application: 'Corporate and business risk analysis' },
  'k-esg-assessment': { application: 'Assessment based on the K-ESG guidelines', evidence: ['Developing automated K-ESG assessment'] },
  html: { application: 'Structuring web pages' },
  css: { application: 'Web design and styling' },
  javascript: { application: 'Implementing web service features' },
  typescript: { application: 'Type-safe web development' },
  react: { application: 'Component-based UI development' },
  nextjs: { application: 'Full-stack web applications' },
  'tailwind-css': { application: 'Responsive web design' },
  'material-ui': { application: 'Building UI components' },
  'responsive-web-design': { application: 'Optimizing for mobile and desktop' },
  supabase: { application: 'Database and user authentication' },
  postgresql: { application: 'Relational database' },
  'rest-api': { application: 'Integrating external services and data' },
  nodejs: { application: 'Server-side web services' },
  git: { application: 'Source code version control' },
  github: { application: 'Project and code management' },
  vercel: { application: 'Deploying web services' },
  docker: { application: 'Container-based development environments' },
  'ai-solution-development': { application: 'Designing and building AI services for business workflows', description: 'The combined ability to turn LLMs, multimodal AI, document analysis and workflow automation into services people actually use at work. Instead of a single score, it is shown through the underlying skills and projects.', evidence: ['ESG Genius — AI-powered ESG assessment platform', 'AI-Powered ERP — manager-approved AI work assistance', 'AI Skin Analysis — image-based skin analysis research'] },
  'openai-api': { application: 'Building LLM-based services' },
  'gemini-api': { application: 'Multimodal data analysis' },
  'anthropic-api': { application: 'AI services and document analysis' },
  'prompt-engineering': { application: 'Optimizing AI responses and task handling' },
  mcp: { application: 'Connecting AI to external tools' },
  'claude-code': { application: 'AI-assisted software development' },
  'openai-codex': { application: 'Code generation and development support' },
  'document-intelligence': { application: 'Automated analysis of business documents', evidence: ['Automated analysis of corporate ESG documents', 'AI-based purchase order analysis'] },
  'workflow-automation': { application: 'Automating repetitive work', evidence: ['Inventory automation and automatic document generation', 'Connecting the workflow from order intake to shipping'] },
  'structured-data-extraction': { application: 'Structuring unstructured data', evidence: ['Tracing assessment evidence and structuring data'] },
  'ai-evaluation': { application: 'Validating AI responses and model performance' },
  'human-in-the-loop': { application: 'AI systems with manager approval', evidence: ['Designing manager-approved AI work assistance'] },
  'academic-research': { application: 'AI and economics research', evidence: ['Studied and reviewed 200+ AI/ML research papers (not publications)'] },
  'research-methodology': { application: 'Research design and empirical analysis' },
  'literature-review': { application: 'Analyzing academic papers and technology trends', evidence: ['Studied 40+ books on AI, machine learning and computer science'] },
  'technical-writing': { application: 'Writing research reports and technical documents' },
  'university-education': { application: 'University courses in AI and data', evidence: ['Industry-Academia Professor, School of Software, Tongmyong University', 'Adjunct Professor, Department of Cosmetics, Kyungsung University'] },
  'technical-communication': { application: 'Explaining complex technology in practical terms', evidence: ['AI education for non-majors', 'Explaining technology to practitioners and consulting'] },
  'business-presentation': { application: 'Consulting presentations' },
  'problem-solving': { application: 'Solving problems in research and industry' },
  'ai-safety': { application: 'Research interest: using AI safely' },
  'ai-control': { application: 'Research interest: keeping AI under meaningful human control' },
  'safe-rl': { application: 'Research interest: reinforcement learning that respects constraints' },
  'trustworthy-ai': { application: 'Research interest: trustworthy AI' },
  'responsible-ai': { application: 'Research interest: responsible use of AI' },
  'autonomous-systems': { application: 'Research interest: autonomous systems' },
  'ai-alignment': { application: 'Research interest: AI aligned with human intent and values' },
  'robust-ml': { application: 'Research interest: machine learning robust to distribution shift and attacks' },
}

const skillsEn: Skill[] = skillsData.map((s) => {
  const t = SKILL_EN[s.id]
  if (!t) return s
  return { ...s, application: t.application, description: t.description ?? t.application, evidence: t.evidence ?? (s.evidence.length ? [] : s.evidence) }
})

const NODE_EN: Record<string, { ko: string; description: string }> = {
  business: { ko: 'Business', description: 'Defining the company’s problem and setting the direction to solve it.' },
  economics: { ko: 'Economics', description: 'Reading industries and markets through data and econometrics.' },
  math: { ko: 'Math & Stats', description: 'The foundation for understanding models and validating results.' },
  ai: { ko: 'AI', description: 'Researching forecasting, classification, and language and image understanding.' },
  data: { ko: 'Data', description: 'Collecting and refining data into a form that can be analyzed.' },
  software: { ko: 'Software', description: 'Turning solutions into web services people actually use.' },
  automation: { ko: 'Automation', description: 'Reducing repetitive work with AI and supporting human decisions.' },
  research: { ko: 'Research & Ed.', description: 'Researching, then passing on what I learn in the language of practice.' },
}

const skillSettingsEn: SkillSettings = {
  ...skillSettings,
  network: { ...skillSettings.network, nodes: skillSettings.network.nodes.map((n) => ({ ...n, ...NODE_EN[n.id] })) },
}

const COMPETENCY_EN: Record<string, string> = {
  'c-consulting': 'Business diagnosis, strategy and process improvement',
  'c-ai-ml': 'Research in machine learning, deep learning and AI models',
  'c-forecasting': 'Forecasting macroeconomic and industry indicators, including LLM-based methods',
  'c-economics': 'Economics, econometrics and data-driven decision making',
  'c-ai-engineering': 'LLMs, RAG, fine-tuning, multimodal AI and AI agents',
  'c-fullstack': 'Building services with Python, React, Next.js, Supabase and APIs',
  'c-automation': 'Automating business work and building AI-powered business systems',
  'c-research-education': 'Academic research, university teaching and technical communication',
}

const competenciesEn: Competency[] = defaultCompetencies.map((c) => ({ ...c, description: COMPETENCY_EN[c.id] ?? c.description }))

/* ---------------- Page ---------------- */

export const aboutMeDataEn: AboutMeData = {
  version: DATA_VERSION,
  basicInfo: {
    name: 'Seonghwe Nam',
    englishName: 'James Nam',
    tagline: 'I find problems with a consultant’s eye and build AI with a developer’s hands.',
    roles: ['AX/DX Consultant', 'AI Researcher', 'AI Solution Developer', 'Educator'],
    education: ['B.A. in International Trade', 'MBA', 'Ph.D. in Economics, Pukyong National University'],
    major: 'Applied Economics, Artificial Intelligence & Time Series Forecasting',
    researchAreas: ['Machine Learning', 'Deep Learning', 'Time Series Forecasting', 'Large Language Models', 'Applied Economics', 'Multimodal AI'],
    experience: '15 years of professional experience · 7+ years in corporate consulting',
    qualifications: ['Certified Management Consultant (Korea)'],
    affiliations: ['Consulting Team Lead, OnPlus Co., Ltd.', 'Industry-Academia Professor, School of Software, Tongmyong University', 'Adjunct Professor, Department of Cosmetics, Kyungsung University'],
    photo: '',
    email: 'namseonghwe@naver.com',
    emailUser: 'namseonghwe',
    linkedin: 'https://kr.linkedin.com/in/james-nam-4784491b0',
    github: 'https://github.com/JamesNam3',
    resumeUrl: 'https://drive.google.com/file/d/1R7lGsniNxjN41P-hplUQKR98trldfVhq/view?usp=sharing',
    headline: 'From Business to Artificial Intelligence',
    intro:
      'Building on expertise in business and economics, I analyze the problems companies face, design solutions with data and artificial intelligence, and build systems that work in real industrial settings.',
    specialties: ['AX/DX Consulting', 'Artificial Intelligence', 'Economic & Time Series Forecasting', 'AI Solution Development', 'Management Consulting', 'Research & Education'],
    metrics: [
      { id: 'm-career', label: 'Professional experience', value: '15+', note: 'Total years of professional experience, including consulting, research, teaching and development.', caption: 'Years', showInHome: true },
      { id: 'm-consulting', label: 'Consulting experience', value: '7+', note: 'Years of corporate consulting.', caption: 'Years', showInHome: true },
      { id: 'm-papers', label: 'Research papers studied', value: '200+', note: 'Number of AI and machine learning research papers I have studied and reviewed. These are not my publications.', caption: 'Papers read · not publications', showInHome: true },
      { id: 'm-books', label: 'Technical books studied', value: '40+', note: 'Number of books on AI, machine learning and computer science I have studied. These are not books I have written.', caption: 'Books studied', showInHome: true },
    ],
  },

  domains: [
    { id: 'business', label: 'Business', ko: 'Business', description: 'The starting point for understanding how companies work, and the basis for business diagnosis and strategy.', career: ['B.A. in International Trade', 'MBA', 'Certified Management Consultant (Korea)'], research: ['Business diagnosis and strategy', 'Business and overseas market analysis', 'ESG and sustainability management'] },
    { id: 'economics', label: 'Economics', ko: 'Economics', description: 'A way of reading industries and markets through data, leading into forecasting research with econometrics and time series analysis.', career: ['Ph.D. in Economics, Pukyong National University'], research: ['Applied Economics', 'Statistics and econometrics', 'Macroeconomic and industry indicator forecasting'] },
    { id: 'ai', label: 'AI Research', ko: 'AI', description: 'Understanding the mathematical and statistical principles of models, and telling what they can and cannot do.', career: ['Studied and reviewed 200+ AI/ML research papers (not publications)', 'Studied 40+ books on AI, machine learning and computer science'], research: ['Machine Learning & Deep Learning', 'Time Series Forecasting', 'Large Language Models (TimeLLM, TimeGPT)', 'AI Safety & Control'] },
    { id: 'software', label: 'Software', ko: 'Software', description: 'Going beyond analysis and design to build systems that are used in real work.', career: ['Developing AI solutions such as ESG Genius and AI-Powered ERP'], research: ['LLM API · RAG · AI Agent', 'Python · TypeScript · React · Next.js', 'Supabase · PostgreSQL · Vercel'] },
    { id: 'consulting', label: 'Consulting', ko: 'Consulting', description: 'Defining business problems and making solutions stick in the field. This is where every area comes together.', career: ['Consulting Team Lead, OnPlus Co., Ltd.', '7+ years of corporate consulting', 'Certified Management Consultant (Korea)'], research: ['Process improvement for manufacturers', 'ESG and sustainability consulting', 'Data-driven decision support'] },
    { id: 'education', label: 'Education', ko: 'Education', description: 'Translating complex technology into language that practitioners and students can understand.', career: ['Industry-Academia Professor, School of Software, Tongmyong University', 'Adjunct Professor, Department of Cosmetics, Kyungsung University'], research: ['University courses in AI and big data', 'Foundational math for AI for non-majors', 'Teaching LLM, RAG and fine-tuning in practice'] },
  ],

  domainLinks: [
    { from: 'business', to: 'economics', label: 'Industry & market analysis' },
    { from: 'economics', to: 'ai', label: 'Time series forecasting' },
    { from: 'ai', to: 'software', label: 'AI solutions' },
    { from: 'software', to: 'consulting', label: 'Workflow automation' },
    { from: 'consulting', to: 'business', label: 'Business diagnosis' },
    { from: 'education', to: 'ai', label: 'AI education' },
    { from: 'education', to: 'consulting', label: 'Knowledge transfer' },
  ],

  sections: [
    {
      id: 'career-story',
      kind: 'story',
      title: 'My AX/DX Career Story',
      heading: 'From Business to Artificial Intelligence',
      showInHome: true,
      displayOrder: 1,
      summary:
        'Studying international trade, business and economics, I came to understand how companies and industries work. Building on my consulting experience, I research and develop AI and software, and I am growing as an AX/DX professional who turns business problems into technical solutions.',
      content: [
        'Studying international trade, business administration and economics, I came to understand how companies and industries work. While consulting for companies, I kept running into the same management problems: repetitive document work, inefficient data management, and decisions that relied on experience alone.',
        'To solve these problems at their root, I have continuously studied artificial intelligence, machine learning, deep learning and software development. I focus in particular on time series forecasting with economic and industry data, forecasting with large language models, and AI systems that can be applied to everyday business work.',
        'Today I do not stop at analyzing a company’s problems. I focus on designing and building practical solutions with AI and software.',
        'The direction of AX/DX I pursue is to connect corporate consulting, academic research, software development and university teaching, so that AI creates real value in industry.',
      ].join('\n\n'),
      items: [
        { id: 't-trade', label: 'Business & International Trade', title: 'B.A. in International Trade', description: 'Studying international trade, I learned how companies, markets and industries are connected.', tags: ['International Trade', 'Global Market'], domain: 'business' },
        { id: 't-mba', label: 'MBA', title: 'MBA', description: 'Studying business administration, I learned how companies are managed and how decisions are made.', tags: ['Strategy', 'Management'], domain: 'business' },
        { id: 't-econ', label: 'Economics', title: 'Ph.D. in Economics, Pukyong National University', description: 'I gained a researcher’s perspective for analyzing economic and industry data with statistics and econometrics.', tags: ['Applied Economics', 'Econometrics'], domain: 'economics', projectIds: ['p-forecast'] },
        { id: 't-consulting', label: 'Management Consulting', title: 'Certified Management Consultant · Corporate Consulting', description: 'Over 7+ years of corporate consulting, I faced field problems first-hand: repetitive document work, inefficient data management and experience-driven decisions. I currently lead the consulting team at OnPlus Co., Ltd.', tags: ['CMC', 'ESG', 'Process Improvement'], domain: 'consulting', projectIds: ['p-esg', 'p-erp'] },
        { id: 't-ai', label: 'AI Research', title: 'AI & Time Series Forecasting Research', description: 'To solve field problems at the root, I research machine learning, deep learning and large language models, focusing on time series forecasting of economic and industry indicators and forecasting with TimeLLM and TimeGPT.', tags: ['ML & DL', 'Time Series', 'LLM'], domain: 'ai', projectIds: ['p-forecast', 'p-skin'] },
        { id: 't-software', label: 'Software Development', title: 'AI Solution Development', description: 'I turn research into systems used in real work, developing AI services tailored to business workflows such as ESG Genius and AI-Powered ERP.', tags: ['LLM API', 'RAG', 'Full-Stack'], domain: 'software', projectIds: ['p-esg', 'p-erp', 'p-skin'] },
        { id: 't-ax', label: 'AX/DX Consulting', title: 'Business × AI × Software × Education', description: 'I connect consulting, research, development and university teaching (Industry-Academia Professor at Tongmyong University, Adjunct Professor at Kyungsung University) so that AI creates value in the field.', tags: ['AX', 'DX', 'Change Design'], domain: 'consulting', projectIds: ['p-esg', 'p-erp', 'p-edu'] },
      ],
    },
    {
      id: 'expertise',
      kind: 'expertise',
      title: 'Core Expertise',
      heading: 'Core Expertise',
      showInHome: false,
      displayOrder: 2,
      summary: '',
      content: 'I do not show proficiency as unsupported scores. Each area is explained by how it was actually used in research and projects.',
      items: [
        { id: 'e-business', title: 'Business & Strategy', summary: 'Defining the problems a company needs to solve through business diagnosis and strategy.', skills: ['Business diagnosis and strategy development', 'Business and overseas market analysis', 'ESG and sustainability consulting', 'Process improvement for manufacturers'], projectIds: ['p-esg', 'p-erp'], domain: 'business' },
        { id: 'e-economics', title: 'Economics & Data Analytics', summary: 'Analyzing economic and industry data with statistics and econometrics to ground decisions in evidence.', skills: ['Economic and industry data analysis', 'Statistics and econometrics', 'Macroeconomic and industry indicator forecasting', 'Data-driven decision making'], projectIds: ['p-forecast'], domain: 'economics' },
        { id: 'e-ai', title: 'Artificial Intelligence & Research', summary: 'Understanding how models work and researching the right method for each forecasting or analysis problem.', skills: ['Machine learning and deep learning', 'Time series forecasting', 'LLM-based forecasting models', 'Research on TimeLLM and TimeGPT', 'Research interest in AI Safety, AI Control and trustworthy AI'], projectIds: ['p-forecast', 'p-skin'], domain: 'ai' },
        { id: 'e-solution', title: 'AI Solution Development', summary: 'Building services that handle business documents and work with LLMs and multimodal AI.', skills: ['Building services on LLM APIs', 'Using RAG and AI agents', 'Multimodal document analysis', 'Data extraction and structuring', 'Workflow automation and AI-assisted decision support'], projectIds: ['p-esg', 'p-erp', 'p-skin'], domain: 'software' },
        { id: 'e-fullstack', title: 'Full-Stack Development', summary: 'Building and deploying the solutions I design as web services.', skills: ['Python', 'JavaScript and TypeScript', 'React and Next.js', 'Supabase and PostgreSQL', 'GitHub and Vercel', 'API integration and web service development'], projectIds: ['p-esg', 'p-erp'], domain: 'software' },
        { id: 'e-education', title: 'Education & Communication', summary: 'Explaining complex technology in language practitioners can use.', skills: ['University courses in AI and big data', 'AI education for non-majors', 'Explaining technology and consulting for practitioners', 'Translating complex technology into practical language'], projectIds: ['p-edu'], domain: 'education' },
      ],
    },
    skillsSection,
    {
      id: 'principles',
      kind: 'principles',
      title: 'How I Work',
      heading: 'How I Work',
      showInHome: true,
      displayOrder: 5,
      summary: '',
      content: 'These four principles come from decisions I made in real projects.',
      items: [
        { id: 'pr-problem', title: 'Problem first, technology second', english: 'Problem First, Technology Second', meaning: 'I choose the right technology only after I understand the company’s problem and how its work is structured. I focus on the problem to solve and the value to create, not on adopting AI for its own sake.', example: 'Building ESG Genius to solve the repetitive document review involved in corporate ESG assessment and reporting.' },
        { id: 'pr-validate', title: 'Research, build and validate', english: 'Research, Build & Validate', meaning: 'I understand the principles and theory behind a technology, confirm what is possible by building it, and validate results with data and experiments.', example: 'A comparative study of traditional statistical, machine learning, deep learning and LLM-based time series forecasting models.' },
        { id: 'pr-human', title: 'The people who use it come first', english: 'Human-Centered AI', meaning: 'Even the best technology creates little value if the people using it cannot understand and apply it. I treat usability and fit with real work as seriously as technical performance.', example: 'Designing automatic purchase order analysis, inventory integration, document generation and a manager approval process for an AI-powered ERP.' },
        { id: 'pr-learning', title: 'Keep learning and connecting', english: 'Continuous Learning & Integration', meaning: 'I do not treat business, economics, statistics, mathematics, AI and software development as separate fields. I connect them to create new solutions.', example: 'Continuously studying books and research papers on AI and machine learning, and applying them to research, university teaching and consulting.' },
      ],
    },
    {
      id: 'projects',
      kind: 'projects',
      title: 'Research & Development',
      heading: 'Research & Development',
      showInHome: true,
      displayOrder: 4,
      summary: '',
      content: 'Open a card to see the purpose, features, tech stack and actual screens.',
      items: [
        { id: 'p-esg', title: 'ESG Genius', subtitle: 'AI-Powered ESG Assessment Platform', status: '개발 중', summary: 'Analyzes a company’s ESG documents with AI to make K-ESG assessment more efficient.', purpose: 'Started to solve the repetitive document review in corporate ESG assessment and reporting. It keeps assessment evidence traceable so that people can verify the results.', features: ['Automatic analysis of corporate ESG documents', 'Automated K-ESG assessment', 'Multimodal document and image analysis', 'Evidence tracing and data structuring', 'More efficient ESG assessment work'], techStack: ['LLM', 'Multimodal AI', 'Document Analysis', 'K-ESG'], links: [], images: [], domains: ['business', 'consulting', 'ai', 'software'], isPublished: true, showInHome: true, featured: true, displayOrder: 1 },
        { id: 'p-erp', title: 'AI-Powered ERP', subtitle: 'Intelligent Enterprise Resource Planning', status: '개발 중', summary: 'Brings AI assistance into the manufacturing workflow from order intake to shipping.', purpose: 'Designs a human-centered business system in which AI helps with repetitive shop-floor work such as purchase order analysis, inventory management and document writing, while final decisions stay with manager approval.', features: ['AI-based purchase order analysis', 'Connected order intake, material purchasing, machining, receiving and shipping', 'Inventory management automation', 'Automatic generation of business documents', 'AI work assistance with manager approval'], techStack: ['LLM', 'Document Analysis', 'Workflow Automation', 'ERP'], links: [], images: [], domains: ['business', 'consulting', 'software'], isPublished: true, showInHome: true, featured: true, displayOrder: 2 },
        { id: 'p-skin', title: 'AI Skin Analysis', subtitle: 'AI-Based Skin Analysis & Personalized Cosmetics', status: '연구 중', summary: 'Researching image-based skin analysis and a system for personalized cosmetic recommendation and formulation.', purpose: 'Analyzing skin images with AI to classify skin conditions, and researching how to connect the results to personalized cosmetic recommendations and formulations.', features: ['Image-based skin condition analysis', 'Research using DINOv3 and multimodal AI', 'Skin condition classification and analysis', 'Research on personalized cosmetic recommendation and formulation'], techStack: ['DINOv3', 'Multimodal AI', 'Computer Vision'], links: [], images: [], domains: ['ai', 'software'], isPublished: true, showInHome: true, featured: true, displayOrder: 3 },
        { id: 'p-forecast', title: 'Economic Forecasting with AI', subtitle: 'Machine Learning & LLM-Based Time Series Forecasting', status: '연구 중', summary: 'Comparing forecasting performance on macroeconomic and industry indicators, from traditional statistical models to LLM-based models.', purpose: 'Comparing traditional statistical, machine learning, deep learning and LLM-based time series models under the same conditions to find which methods suit economic and industry indicator forecasting.', features: ['Macroeconomic and industry indicator forecasting', 'Comparison of traditional statistical and machine learning models', 'Forecasting research with TimeLLM and TimeGPT', 'Time series forecasting research with GPT-2, BERT and LLaMA', 'Multi-horizon, rolling-window performance evaluation'], techStack: ['TimeLLM', 'TimeGPT', 'GPT-2', 'BERT', 'LLaMA', 'Rolling Window'], links: [], images: [], domains: ['economics', 'ai'], isPublished: true, showInHome: true, featured: true, displayOrder: 4 },
        { id: 'p-edu', title: 'AI Education', subtitle: 'Artificial Intelligence & Data Science Education', status: '운영 중', summary: 'Teaching artificial intelligence and data science at universities and in industry.', purpose: 'Designing lectures and labs so that both majors and non-majors understand how AI works and can actually use it.', features: ['University courses in AI and big data', 'Hands-on Python and machine learning classes', 'Foundational math for AI for non-majors', 'Using LLMs, RAG, fine-tuning and AI services'], techStack: ['Python', 'Machine Learning', 'LLM', 'RAG', 'Fine-Tuning'], links: [], images: [], domains: ['education', 'ai'], isPublished: true, showInHome: true, featured: false, displayOrder: 5 },
      ],
    },
    {
      id: 'personal',
      kind: 'text',
      title: 'Beyond My Profession',
      heading: 'Beyond My Profession',
      showInHome: false,
      displayOrder: 6,
      summary: '',
      content: [
        'I enjoy the process of learning new technology and building things myself. I keep studying books and research papers on AI and machine learning, and apply what I learn to my research and software development.',
        'I also care about explaining and teaching complex technology so that others can understand it easily. Through university teaching and consulting, I value the moment knowledge turns into a real solution.',
        'Beyond what AI can do, I am deeply interested in its safety, reliability and our ability to keep it under human control.',
        'Personally, I enjoy reading, music, playing the guitar and creative projects with new technology.',
      ].join('\n\n'),
    },
    {
      id: 'growth',
      kind: 'growth',
      title: 'Growth Goals',
      heading: 'Building a Better Future with AI',
      showInHome: true,
      displayOrder: 7,
      summary:
        'Grounded in an understanding of business problems and the industrial field, I want to turn AI into real business value, and in the long run contribute to safe and trustworthy AI.',
      content: [
        'My goal is to grow as an AX/DX professional who turns AI into real business value, grounded in an understanding of management and the industrial field.',
        'I want to analyze business processes, automate repetitive work, and help data-driven decisions and AI become part of how organizations work every day.',
        'In the long run, beyond improving what AI can do, I want to keep researching AI Safety, AI Control and Responsible AI so that AI can be used safely and reliably.',
        'Ultimately, I aim to connect business, economics, AI and software engineering so that companies and society can use technological progress effectively and safely.',
      ].join('\n\n'),
      items: [
        { id: 'g-short', stage: 'Short-Term', title: 'Business innovation with AI solutions', description: 'Delivering real business innovation and AI solutions for companies' },
        { id: 'g-mid', stage: 'Mid-Term', title: 'Industry-specific AX/DX methods', description: 'Building industry-specific AX/DX methodologies and AI-powered business systems' },
        { id: 'g-long', stage: 'Long-Term', title: 'Trustworthy AI', description: 'Contributing to AI Safety and AI Control research and to trustworthy AI' },
      ],
    },
  ],

  skillCategories: skillCategories.map((c) => ({ ...c, ...CATEGORY_EN[c.id] })),
  skills: skillsEn,
  skillSettings: skillSettingsEn,
  competencies: competenciesEn,
  homeSettings: defaultHomeSettings,
}

export default aboutMeDataEn
