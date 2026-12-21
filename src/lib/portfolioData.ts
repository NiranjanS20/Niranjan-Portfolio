export interface ExperienceItem {
  id: string
  role: string
  organization: string
  period?: string
  location: string
  bullets: readonly string[]
}

export interface ProjectImage {
  id: string
  src: string
  alt: string
  width: number
  height: number
  eyebrow: string
  caption: string
}

export interface ProjectRolePortal {
  id: string
  role: string
  audience: string
  summary: string
}

export interface ProjectWorkflowPillar {
  number: string
  tag: string
  title: string
  description: string
}

export interface ProjectBenchmark {
  id: string
  pipeline: string
  method: string
  metrics: readonly string[]
  latencyOrNote: string
}

export interface ProjectWorkspaceTool {
  number: string
  category: string
  name: string
  summary: string
}

export interface ProjectStackLayer {
  id: string
  label: string
  technologies: readonly string[]
}

export interface ProjectImpactStat {
  id: string
  value: string
  label: string
  detail: string
}

export interface ProjectDeepDive {
  eventBadge: string
  tagline: string
  overview: string
  scopeSummary: string
  minesHighlight: readonly string[]
  contributors: readonly string[]
  ownershipLayers: readonly { layer: string; detail: string }[]
  images: readonly ProjectImage[]
  portals: readonly ProjectRolePortal[]
  pillars: readonly ProjectWorkflowPillar[]
  benchmarks: readonly ProjectBenchmark[]
  tools: readonly ProjectWorkspaceTool[]
  stackLayers: readonly ProjectStackLayer[]
  engineeringStats: readonly ProjectImpactStat[]
}

export interface ProjectItem {
  id: string
  name: string
  subtitle?: string
  description: string
  featured: boolean
  recommended?: boolean
  note?: string
  metrics?: readonly string[]
  stack: readonly string[]
  githubUrl: string
  liveUrl?: string
  details?: ProjectDeepDive
}

export interface SkillGroup {
  id: string
  category: string
  items: readonly string[]
}

export interface GitHubStatCard {
  id: string
  title: string
  src: string
  alt: string
  width: number
  height: number
  wide?: boolean
}

export interface GitHubSectionData {
  heading: string
  username: string
  profileUrl: string
  introPrefix: string
  fallbackLabel: string
  cards: readonly GitHubStatCard[]
}

export interface LeadershipItem {
  id: string
  title: string
  period?: string
  description: string
}

export interface EducationItem {
  id: string
  degree: string
  institution: string
  period: string
  grade: string
}

export interface ImpactStatItem {
  id: string
  value: number
  suffix: string
  decimals?: number
  label: string
}

export interface ContactLinkItem {
  id: 'email' | 'linkedin' | 'github' | 'instagram'
  label: string
  display: string
  href: string
  external: boolean
}

export interface ContactSectionData {
  heading: string
  inviteHeading: string
  inviteBody: string
  directLinks: readonly ContactLinkItem[]
  form: {
    nameLabel: string
    namePlaceholder: string
    emailLabel: string
    emailPlaceholder: string
    messageLabel: string
    messagePlaceholder: string
    submitLabel: string
    sendingLabel: string
    successMessage: string
    errorMessage: string
    networkErrorMessage: string
  }
}

export interface NavLinkItem {
  label: string
  href: string
  sectionId: string
}

export const NAV_LINKS: readonly NavLinkItem[] = [
  { label: 'About', href: '#about', sectionId: 'about' },
  { label: 'Impact', href: '#impact', sectionId: 'impact' },
  { label: 'Experience', href: '#experience', sectionId: 'experience' },
  { label: 'Projects', href: '#projects', sectionId: 'projects' },
  { label: 'Skills', href: '#skills', sectionId: 'skills' },
  { label: 'GitHub', href: '#github', sectionId: 'github' },
  { label: 'Education', href: '#education', sectionId: 'education' },
  { label: 'Contact', href: '#contact', sectionId: 'contact' },
]

export const SECTION_HEADINGS = {
  impact: 'Impact',
  experience: 'Experience',
  projects: 'Projects',
  skills: 'Skills',
  leadership: 'Leadership & Activities',
  education: 'Education',
  contact: 'Contact',
} as const

export const IMPACT_STATS: readonly ImpactStatItem[] = [
  {
    id: 'route-distance',
    value: 12.3,
    suffix: '%',
    decimals: 1,
    label: 'Lower route distance (QIDRE vs GA/ACO)',
  },
  {
    id: 'travel-time',
    value: 14.4,
    suffix: '%',
    decimals: 1,
    label: 'Lower travel time (QIDRE vs GA/ACO)',
  },
  {
    id: 'expo-applicants',
    value: 350,
    suffix: '+',
    decimals: 0,
    label: 'Applicants on Internship Expo platform',
  },
  {
    id: 'cgpa',
    value: 8.86,
    suffix: '',
    decimals: 2,
    label: 'CGPA out of 10.0',
  },
]

export const EXPERIENCES: readonly ExperienceItem[] = [
  {
    id: 'tedxcrce',
    role: 'Technical Head',
    organization: 'TEDxCRCE',
    period: 'Jul 2026 – Present',
    location: 'Mumbai, Maharashtra',
    bullets: [
      'Lead technical execution for TEDxCRCE, contributing to the official website, digital infrastructure, and technology workflows for the 2026–27 council.',
      'Coordinate technical requirements across teams while maintaining reliable event-facing digital systems and workflows.',
    ],
  },
  {
    id: 'zeu',
    role: 'Software Engineering Intern',
    organization: 'Zeu',
    period: 'May 2026 – Sep 2026',
    location: 'Mumbai, Maharashtra',
    bullets: [
      'Develop customer and shopkeeper applications for a hyperlocal commerce platform using React, React Native, Node.js, Express, Socket.IO, and TiDB.',
      'Contribute to APIs, inventory, cart, ordering, authentication, real-time workflows, and frontend feature development across web and mobile systems.',
    ],
  },
  {
    id: 'internship-expo-2026',
    role: 'Technical / Event Team',
    organization: 'Internship Expo 2026',
    location: 'Mumbai, Maharashtra',
    bullets: [
      'Supported smooth execution of the Internship Expo platform and coordinated shortlisted interviewees throughout the recruitment process.',
      'Contributed to a platform handling 350+ applicants, supporting candidate organization and interview operations.',
    ],
  },
]

export const PROJECTS: readonly ProjectItem[] = [
  {
    id: 'qidre',
    name: 'QIDRE',
    subtitle: 'Quantum-Inspired Dynamic Routing Engine',
    description:
      'Quantum-Inspired Dynamic Routing Engine benchmarked against GA and ACO baselines.',
    featured: true,
    recommended: true,
    note: 'Twelve percent shorter routes. Still counting.',
    metrics: [
      '12.3% lower route distance',
      '14.4% lower travel time',
    ],
    stack: [
      'FastAPI',
      'PostgreSQL/PostGIS',
      'NetworkX',
      'Redis',
      'QPSO',
      'Qiskit',
    ],
    githubUrl: 'https://github.com/NiranjanS20/QIDRE',
  },
  {
    id: 'moil',
    name: 'MOIL',
    subtitle: 'Enterprise Geospatial AI & Subsurface Prospectivity Platform',
    description:
      'Enterprise geospatial AI and subsurface prospectivity platform built for Manganese Ore India Limited (SIH 2026 — PS 26009), unifying 2D/3D GNNs, production forecasting, shortfall diagnosis, and IBM compliance.',
    featured: true,
    note: 'Mines, meet machine learning.',
    metrics: [
      '0.8400 R² / 99.49% 3D GAT cutoff acc',
      '99.73% 2D prospectivity GNN acc',
      '-95.3% initial JS wire size',
    ],
    stack: [
      'React 19',
      'FastAPI',
      'PostgreSQL/PostGIS',
      'PyTorch Geometric',
      'XGBoost',
      'CatBoost + SHAP',
      'MapLibre GL',
      'Three.js',
    ],
    githubUrl: 'https://github.com/NiranjanS20/MOIL-Intelligence-Platform',
    details: {
      eventBadge: 'Smart India Hackathon 2026 · PS 26009',
      tagline:
        'Enterprise geospatial AI, 3D subsurface prospectivity, production forecasting, and IBM compliance for Manganese Ore India Limited.',
      overview:
        'Built for Manganese Ore India Limited (MOIL) under Smart India Hackathon 2026 (Problem Statement 26009), this platform unifies 2D/3D Graph Neural Networks (GNNs), 36-month exogenous production forecasting, SHAP-explained shortfall diagnosis, and Indian Bureau of Mines (IBM) MCDR compliance tracking inside one role-based web application.',
      scopeSummary:
        'Covers 10 active MOIL mines (open-cast and underground across Maharashtra and Madhya Pradesh) across 3 strict JWT RBAC portals.',
      minesHighlight: [
        'Dongri Buzurg',
        'Chikla',
        'Kandri',
        'Beldongri',
        '6 more MOIL leases across MH & MP',
      ],
      contributors: [
        'Niranjan Shanbhag (NiranjanS20)',
        'Manthan Pagaria (Manthan2907)',
        'Vihan Shah',
        'DakShetty',
      ],
      ownershipLayers: [
        {
          layer: 'Backend & RBAC',
          detail:
            'FastAPI async APIs, PyJWT 3-role RBAC (admin, site_manager, industry_viewer), L1 caching, and single-origin serving.',
        },
        {
          layer: 'Database & GIS',
          detail:
            'PostgreSQL 16+ with PostGIS (SRID 4326 POINT/POLYGON + GiST spatial indexes), GeoAlchemy2, and Alembic migrations.',
        },
        {
          layer: 'ML/DL & Data Pipeline',
          detail:
            '5-stage ML/DL + SHAP + 2D/3D GNN pipeline with rasterio/GeoPandas raster processing and pdfplumber IBM MCDR ingestion.',
        },
        {
          layer: 'Frontend & 3D GIS UI',
          detail:
            'React 19 + TypeScript workspace across 3 role portals and 5 operational intelligence tools with MapLibre GL, Three.js, ECharts, and Plotly.',
        },
      ],
      images: [
        {
          id: 'landing-portal',
          src: '/projects/moil/landing-page.png',
          alt: 'MOIL Digital Mine Portal entry screen showing MOIL Limited branding and Explore Mine action',
          width: 1024,
          height: 481,
          eyebrow: '01 · Portal Entry',
          caption:
            'MOIL Digital Mine Portal entry view routing users into role-isolated operational workspaces.',
        },
        {
          id: 'three-pillars',
          src: '/projects/moil/3-pillars.png',
          alt: 'What We Are Solving overview: Identify Manganese Potential, Predict Production Shortfalls, Recommend Corrective Actions',
          width: 1024,
          height: 471,
          eyebrow: '02 · Core Intelligence Goals',
          caption:
            'From uncertain reserves to predictable production: geological prospectivity, shortfall early warning, and decision support.',
        },
        {
          id: 'site-manager-deck',
          src: '/projects/moil/site-manager-deck.png',
          alt: 'Site Manager Operations Cockpit for Dongri Buzurg Mine displaying risk events, DGMS & IBM compliance, production pulse, and active benches matrix',
          width: 1161,
          height: 591,
          eyebrow: '03 · Operations Cockpit',
          caption:
            'Site Manager lease cockpit for Dongri Buzurg tracking risk events, 94.2% DGMS & IBM compliance, shift shortfall, and active working benches.',
        },
        {
          id: 'tools-architecture',
          src: '/projects/moil/tools-mine-operations.png',
          alt: 'Explore the Tools Available Across Your Mine Operations: Mine Overview, Production Intelligence, Mine Intelligence, Decision Support, and Reports',
          width: 819,
          height: 581,
          eyebrow: '04 · Services & Modules',
          caption:
            'Five modular digital mine workspaces covering spatial lease mapping, forecasting, 3D reserve intelligence, interventions, and automated reports.',
        },
      ],
      portals: [
        {
          id: 'admin',
          role: 'Administrator (HQ Executives)',
          audience: 'Corporate HQ · Global Portfolio',
          summary:
            'Global command access to the Admin Control Center and cross-mine Portfolio View across all 10 MOIL operations.',
        },
        {
          id: 'site-manager',
          role: 'Site Manager (Geologists / Operations)',
          audience: 'Assigned Lease Scope',
          summary:
            'Lease-restricted access to 3D Subsurface Block Models, XGBoost Production Forecasts, active bench matrices, and Corrective Actions.',
        },
        {
          id: 'industry-viewer',
          role: 'Industry Viewer (B2B Buyers)',
          audience: 'Sanitized External View',
          summary:
            'Sanitized supply-reliability indicators, DGMS/IBM ESG & compliance posture, and quarterly ore availability outlook.',
        },
      ],
      pillars: [
        {
          number: '01',
          tag: 'Geology & Reserves',
          title: 'Identify Manganese Potential',
          description:
            'Fuses 2D remote-sensing rasters (NDVI, LST, Elevation) and 3D drillhole k-NN graphs to map high-grade mineralization zones.',
        },
        {
          number: '02',
          tag: 'Production Risk',
          title: 'Predict Production Shortfalls',
          description:
            'Models 36-month historical series alongside equipment downtime, weather conditions, and blasting delays to catch shortfalls early.',
        },
        {
          number: '03',
          tag: 'Decision Support',
          title: 'Recommend Corrective Actions',
          description:
            'Pairs CatBoost predictions with SHAP TreeExplainer to propose schedule adjustments, blasting optimizations, and equipment reallocation.',
        },
      ],
      benchmarks: [
        {
          id: '3d-gat',
          pipeline: '3D Subsurface Engine',
          method: '3D Graph Attention Network (GAT) on drillhole k-NN graphs',
          metrics: [
            'R² = 0.8400',
            'RMSE = 1.7680 %Mn',
            'MAE = 1.1858 %Mn',
            '99.49% acc at ≥20% Mn cutoff (87 TP, 38 FP, 9,862 TN, 13 FN)',
          ],
          latencyOrNote: '~1.02s per 10,000 volumetric intervals',
        },
        {
          id: '2d-gnn',
          pipeline: '2D Prospectivity GNN',
          method:
            '2D GAT / GraphSAGE on remote-sensing rasters (NDVI, LST, Elevation)',
          metrics: [
            '99.73% accuracy',
            'RMSE = 0.0433',
            '10 TP, 8 FP, 2,979 TN, 0 FN',
          ],
          latencyOrNote: '~47 ms across 2,997 grid cells',
        },
        {
          id: 'xgboost',
          pipeline: 'Production Forecaster',
          method: 'Tuned XGBoost (36-month series with exogenous features)',
          metrics: [
            'RMSE = 97.49 t/day',
            'MAE = 80.57',
            'MAPE = 10.4%',
            'Outperforms SARIMAX (107.27), Prophet (201.49), Holt-Winters (212.49)',
          ],
          latencyOrNote: '~86 ms per day forecast horizon',
        },
        {
          id: 'catboost-shap',
          pipeline: 'Corrective Action Engine',
          method: 'CatBoost + SHAP TreeExplainer',
          metrics: [
            '100% acc (F1 = 1.0000) on synthetic rule-engine test split',
            '16 / 36 / 3 / 13 TPs, 0 FP/FN',
          ],
          latencyOrNote: 'Explainable feature attribution per action recommendation',
        },
      ],
      tools: [
        {
          number: '01',
          category: 'Spatial & Lease Mapping',
          name: 'Mine Overview',
          summary:
            'Interactive PostGIS lease boundaries, active pit benches, dewatering sumps, and ROM handling points.',
        },
        {
          number: '02',
          category: 'Production & Output Trends',
          name: 'Production Intelligence',
          summary:
            '36-month production pulse, shift shortfall alerts, and XGBoost exogenous trajectory comparison.',
        },
        {
          number: '03',
          category: 'Geological & Reserve Analysis',
          name: 'Mine Intelligence',
          summary:
            '3D Three.js subsurface block visualization and 2D/3D GNN manganese prospectivity heatmaps.',
        },
        {
          number: '04',
          category: 'Operations & Risk Management',
          name: 'Decision Support',
          summary:
            'SHAP-ranked shortfall drivers paired with actionable corrective interventions and Gemini Copilot insights.',
        },
        {
          number: '05',
          category: 'Operational & Executive Summaries',
          name: 'Reports',
          summary:
            'Automated Jinja2 + Matplotlib PDF executive dossiers and IBM MCDR compliance exports.',
        },
      ],
      stackLayers: [
        {
          id: 'frontend',
          label: 'Frontend',
          technologies: [
            'React 19.2',
            'TypeScript ~6.0',
            'Vite 8.2',
            'Tailwind CSS v4',
            'React Router DOM 7.18',
            'Framer Motion',
            'Lucide React',
            'oxlint',
          ],
        },
        {
          id: 'geospatial-3d',
          label: 'Geospatial, 3D & Viz',
          technologies: [
            'MapLibre GL JS 6.11',
            'Leaflet 1.9 + react-leaflet',
            'Three.js 0.185',
            '@react-three/fiber & drei',
            'ogl',
            'Apache ECharts 6.1',
            'Plotly',
          ],
        },
        {
          id: 'backend-auth',
          label: 'Backend & Auth',
          technologies: [
            'FastAPI',
            'Uvicorn',
            'Pydantic v2',
            'httpx (async)',
            'PyJWT (3-role RBAC)',
            'Jinja2 + Matplotlib PDF',
            'Google Gemini Copilot',
            'Playwright CDP',
          ],
        },
        {
          id: 'database',
          label: 'Database & Spatial',
          technologies: [
            'PostgreSQL 16+',
            'asyncpg',
            'SQLAlchemy 2.0 Async',
            'Alembic',
            'PostGIS (SRID 4326 + GiST)',
            'GeoAlchemy2',
          ],
        },
        {
          id: 'ml-dl',
          label: 'ML/DL & Data Pipeline',
          technologies: [
            'PyTorch',
            'PyTorch Geometric (2D/3D GAT, GraphSAGE)',
            'XGBoost',
            'CatBoost',
            'Scikit-learn',
            'SHAP TreeExplainer',
            'Rasterio',
            'GeoPandas / Fiona / Shapely',
            'pdfplumber (IBM MCDR)',
            'Pandas & NumPy',
          ],
        },
      ],
      engineeringStats: [
        {
          id: 'transfer-weight',
          value: '-87.4%',
          label: 'Landing Transfer Weight',
          detail: '10.90 MB → 1.37 MB via route code-splitting & asset optimization',
        },
        {
          id: 'js-wire',
          value: '-95.3%',
          label: 'Initial JS Wire Size',
          detail: '2,588,472 B → 120,802 B on initial load',
        },
        {
          id: 'warm-latency',
          value: '-75.1%',
          label: 'Warm Revisit Latency',
          detail: '243.30 ms → 60.60 ms using role-isolated client L1 cache',
        },
        {
          id: 'cors-preflights',
          value: '6 → 0',
          label: 'CORS Preflights',
          detail: 'Eliminated OPTIONS round-trips via single-origin FastAPI serving',
        },
        {
          id: 'test-coverage',
          value: '51 + 33',
          label: 'Verified Tests & Views',
          detail: '51 passing pytest suites + 33-view multi-role Playwright crawl (0 errors)',
        },
      ],
    },
  },
  {
    id: 'gridmitra',
    name: 'GridMitra',
    subtitle: 'Probabilistic Microgrid Reliability Platform',
    description:
      'Probabilistic Microgrid Reliability Platform evaluated with calibrated quantile forecasts.',
    featured: true,
    note: 'Forecasts with honest error bars.',
    metrics: [
      '0.0412 q0.1 and 0.0521 q0.9 pinball loss',
      '100% calibrated coverage on the benchmark test',
    ],
    stack: ['LightGBM', 'Pyomo', 'Newton–Raphson power flow'],
    githubUrl: 'https://github.com/NiranjanS20/GridMitra',
  },
  {
    id: 'delphiminds-ai',
    name: 'DelphiMinds-AI',
    subtitle: 'AI Career Intelligence Platform',
    description:
      'Parses resumes, identifies skill gaps, and generates personalized career recommendations and learning paths using ML and LLM workflows.',
    featured: false,
    note: 'Career advice, one resume at a time.',
    stack: ['JavaScript', 'PostgreSQL', 'Gemini/Groq APIs'],
    githubUrl: 'https://github.com/NiranjanS20/DelphiMinds-AI',
  },
]

export const SKILL_GROUPS: readonly SkillGroup[] = [
  {
    id: 'languages',
    category: 'Languages',
    items: ['C', 'C++', 'Java', 'Python', 'JavaScript', 'TypeScript'],
  },
  {
    id: 'frontend',
    category: 'Frontend',
    items: [
      'React.js',
      'Next.js',
      'React Native',
      'Tailwind CSS',
      'Vite',
      'HTML5',
      'CSS3',
    ],
  },
  {
    id: 'backend',
    category: 'Backend',
    items: [
      'Node.js',
      'Express.js',
      'FastAPI',
      'Flask',
      'REST APIs',
      'Socket.IO',
    ],
  },
  {
    id: 'ai-ml',
    category: 'AI/ML',
    items: [
      'Scikit-learn',
      'LightGBM',
      'Pyomo',
      'Machine Learning',
      'Deep Learning',
      'LLM APIs',
      'RAG',
    ],
  },
  {
    id: 'databases-tools',
    category: 'Databases & Tools',
    items: [
      'PostgreSQL',
      'PostGIS',
      'MySQL',
      'Supabase',
      'TiDB',
      'Redis',
      'Git',
      'GitHub',
      'Docker',
      'Firebase',
      'Postman',
    ],
  },
]

export const GITHUB_DATA: GitHubSectionData = {
  heading: 'GitHub',
  username: 'NiranjanS20',
  profileUrl: 'https://github.com/NiranjanS20',
  introPrefix: 'Open-source repositories and activity for',
  fallbackLabel: 'View GitHub profile',
  cards: [
    {
      id: 'profile-details',
      title: 'Profile Details',
      src: 'https://github-profile-summary-cards.vercel.app/api/cards/profile-details?username=NiranjanS20&theme=github_dark',
      alt: 'GitHub profile details summary for NiranjanS20',
      width: 700,
      height: 200,
      wide: true,
    },
    {
      id: 'stats',
      title: 'Stats',
      src: 'https://github-profile-summary-cards.vercel.app/api/cards/stats?username=NiranjanS20&theme=github_dark',
      alt: 'GitHub overall stats card for NiranjanS20',
      width: 340,
      height: 200,
    },
    {
      id: 'repos-per-language',
      title: 'Repos per Language',
      src: 'https://github-profile-summary-cards.vercel.app/api/cards/repos-per-language?username=NiranjanS20&theme=github_dark',
      alt: 'Repositories per language chart for NiranjanS20',
      width: 340,
      height: 200,
    },
    {
      id: 'most-commit-language',
      title: 'Most-Used Language',
      src: 'https://github-profile-summary-cards.vercel.app/api/cards/most-commit-language?username=NiranjanS20&theme=github_dark',
      alt: 'Most-used commit languages chart for NiranjanS20',
      width: 340,
      height: 200,
    },
    {
      id: 'productive-time',
      title: 'Productive Time',
      src: 'https://github-profile-summary-cards.vercel.app/api/cards/productive-time?username=NiranjanS20&theme=github_dark&timeZone=Asia/Kolkata',
      alt: 'Productive coding hours chart for NiranjanS20',
      width: 340,
      height: 200,
    },
    {
      id: 'streak',
      title: 'Streak',
      src: 'https://streak-stats.demolab.com?user=NiranjanS20&theme=dark&background=0D1117&ring=D5D5D5&fire=D5D5D5&currStreakLabel=D5D5D5&border=D5D5D5&stroke=D5D5D5&border_radius=10',
      alt: 'GitHub contribution streak stats for NiranjanS20',
      width: 495,
      height: 195,
      wide: true,
    },
  ],
}

export const LEADERSHIP_ACTIVITIES: readonly LeadershipItem[] = [
  {
    id: 'tedxcrce-lead',
    title: 'Technical Head, TEDxCRCE (2026–27 council)',
    period: 'Jul 2026 – Present',
    description:
      'Technical lead for the official website and digital infrastructure.',
  },
  {
    id: 'class-rep',
    title: 'Class Representative',
    period: '2026 – Present',
    description:
      'Coordinate faculty-student communication, academic updates, and issue resolution for the class.',
  },
  {
    id: 'mumbai-sustainability-centre',
    title: 'Team Lead, Mumbai Sustainability Centre (NGO)',
    description:
      'Led student activities, field-work coordination, and progress tracking for sustainability initiatives.',
  },
]

export const EDUCATION: readonly EducationItem[] = [
  {
    id: 'btech-ce',
    degree: 'B.Tech. in Computer Engineering',
    institution: 'Fr. Conceicao Rodrigues College of Engineering, Mumbai',
    period: '2024 – 2028',
    grade: 'CGPA 8.86 / 10.0',
  },
]

export const CONTACT_DATA: ContactSectionData = {
  heading: 'Contact',
  inviteHeading: "Let's build something together.",
  inviteBody:
    'I am always open to collaborating on full stack products, machine learning research, and impactful engineering teams.',
  directLinks: [
    {
      id: 'email',
      label: 'Email',
      display: 'nshanbhag345@gmail.com',
      href: 'mailto:nshanbhag345@gmail.com',
      external: false,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      display: 'linkedin.com/in/niranjan-shanbhag-231676317',
      href: 'https://www.linkedin.com/in/niranjan-shanbhag-231676317/',
      external: true,
    },
    {
      id: 'github',
      label: 'GitHub',
      display: 'github.com/NiranjanS20',
      href: 'https://github.com/NiranjanS20',
      external: true,
    },
    {
      id: 'instagram',
      label: 'Instagram',
      display: '@nirxnjxn_03',
      href: 'https://www.instagram.com/nirxnjxn_03/',
      external: true,
    },
  ],
  form: {
    nameLabel: 'Name',
    namePlaceholder: 'Your name',
    emailLabel: 'Email',
    emailPlaceholder: 'you@example.com',
    messageLabel: 'Message',
    messagePlaceholder: 'Tell me about your project or idea...',
    submitLabel: 'Send Message',
    sendingLabel: 'Sending...',
    successMessage: 'Thanks, your message was sent.',
    errorMessage:
      'Something went wrong. Please try again or email me directly.',
    networkErrorMessage:
      'Could not reach the server. Please check your connection and try again, or email me directly.',
  },
}
