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

export interface ProjectDeepDiveHeadings {
  chapter1Eyebrow?: string
  portalsHeading?: string
  chapter2Eyebrow?: string
  chapter2Title?: string
  benchmarksHeading?: string
  chapter3Eyebrow?: string
  chapter3Title?: string
  chapter4Eyebrow?: string
  chapter4Title?: string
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
  headings?: ProjectDeepDiveHeadings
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
    subtitle: 'Quantum-Inspired Dynamic Route Engine',
    description:
      'Multi-objective fleet routing & dynamic traffic optimization platform for Mumbai MMR (SIH26137), pairing Macro-QPSO / Micro-QAOA with EV/ICE thermodynamic physics and driver workload equity.',
    featured: true,
    recommended: true,
    note: '39,281 Mumbai intersections, balanced with physics.',
    metrics: [
      '39,281 MMR nodes · 87,485 directed edges',
      '25/25 pytest API & eco-physics tests passing',
    ],
    stack: [
      'React 19',
      'FastAPI',
      'NetworkX',
      'OSMnx',
      'QPSO + Qiskit',
      'MapLibre GL',
      'SSE Streaming',
    ],
    githubUrl: 'https://github.com/NiranjanS20/QIDRE',
    details: {
      eventBadge: 'SIH Problem Statement SIH26137 · Mumbai MMR',
      tagline:
        'Optimize Every Delivery. Move More with Less — Hybrid Macro-QPSO / Micro-QAOA routing with closed-loop EV/ICE physics and Mumbai operational resilience.',
      overview:
        'Built between September 25 and October 23, 2026 across 21 commits for the Mumbai Metropolitan Region (MMR), QIDRE solves multi-vehicle capacity-constrained routing using delta-potential Macro-QPSO, local Micro-QAOA sub-tour refinement on Qiskit Aer / IBM Quantum Runtime, live TomTom traffic, and SSE async job streaming over cached OpenStreetMap .graphml networks (no database required).',
      scopeSummary:
        '6 cached Mumbai MMR road graphs totaling 39,281 nodes and 87,485 directed edges with 2D KDTree + Contraction Hierarchies distance oracle.',
      minesHighlight: [
        'BKC (9,626 nodes)',
        'Andheri (8,489 nodes)',
        'Lower Parel (6,252 nodes)',
        'Borivali (5,938 nodes)',
        'Powai (5,351 nodes)',
        'Churchgate (3,625 nodes)',
      ],
      contributors: [
        'Niranjan Shanbhag (NiranjanS20)',
        'DakShetty',
        'Manthan Pagaria (Manthan2907)',
      ],
      ownershipLayers: [
        {
          layer: 'NiranjanS20 · Frontend Views & Docs (3 commits)',
          detail:
            'Built multi-page React 19 UI views (StitchApp.tsx & multi-workspace pages) alongside project documentation.',
        },
        {
          layer: 'DakShetty · FastAPI, Graphs & Core Solvers (9 commits)',
          detail:
            'FastAPI backend, OSMnx road-graph loader, KDTree + Contraction Hierarchies oracle, core QPSO solver, GA/ACO/ILP/Clarke-Wright baselines, TomTom traffic refresh, and map integration.',
        },
        {
          layer: 'Manthan2907 · Hybrid QAOA, Physics & Ops A–D (9 commits)',
          detail:
            'Macro-QPSO / Micro-QAOA decomposition (Qiskit Aer + IBM Quantum Runtime), QSVR traffic ML, FleetEnergyEngine, TurnAnalyzer, Gini equity penalty, Operations Intelligence Modules A–D, and eco-cognitive pytest suite.',
        },
      ],
      headings: {
        chapter1Eyebrow: 'Chapter 01 · Origin, MMR Network & Architecture',
        portalsHeading: 'Hybrid Quantum & Eco-Cognitive Core',
        chapter2Eyebrow: 'Chapter 02 · Live Route Comparison & Solver Benchmarks',
        chapter2Title: 'Multi-Objective Metaheuristics vs Classical Baselines',
        benchmarksHeading: 'Solver Architecture & Reported Benchmarks (README.md)',
        chapter3Eyebrow: 'Chapter 03 · Weather, Festive & Driver Wellbeing',
        chapter3Title: 'Verified Eco-Cognitive Physics, Equity & Pytest Coverage',
        chapter4Eyebrow: 'Chapter 04 · Scenario Simulator, MMR Zones & Full Stack',
        chapter4Title: 'Six Mumbai Corridors, Stress-Testing & Tech Stack',
      },
      images: [
        {
          id: 'qidre-landing',
          src: '/projects/qidre/landing-page.png',
          alt: 'QIDRE Quantum Route Engine landing screen detailing Point-to-Point, Fleet Engine, Thermodynamic Physics, and Driver Ergonomics',
          width: 1351,
          height: 642,
          eyebrow: '01 · Engine Overview',
          caption:
            'QIDRE home view highlighting real-time OpenStreetMap + TomTom traffic fusion, QPSO sampling, thermodynamic energy, and driver ergonomics.',
        },
        {
          id: 'qidre-maps',
          src: '/projects/qidre/maps.png',
          alt: 'QIDRE Compare Routes view plotting BKC to Santacruz East on MapLibre GL with CARTO dark tiles and distance vs time comparison',
          width: 1366,
          height: 636,
          eyebrow: '02 · Route Comparison',
          caption:
            'Interactive MapLibre GL + CARTO corridor comparison between shortest physical distance and live traffic-weighted fastest paths in BKC, Mumbai.',
        },
        {
          id: 'qidre-wellbeing',
          src: '/projects/qidre/situation-consider.png',
          alt: 'Modules A and B: Weather & Festive Delay Engine for Mumbai zones and Driver Workload Strain Index with Gini fairness rebalance',
          width: 1348,
          height: 633,
          eyebrow: '03 · Weather & Driver WSI',
          caption:
            'Modules A & B: Mumbai Monsoon/Festive delay multipliers across 6 zones paired with Driver Workload Strain Index (Gini <= 0.15 equity threshold).',
        },
        {
          id: 'qidre-what-if',
          src: '/projects/qidre/what-if.png',
          alt: 'Modules C and D: Heavy Monsoon Scenario Simulator, Mumbai Arterial Waterlogging Radar, and ranked Corrective Action Tips',
          width: 1345,
          height: 641,
          eyebrow: '04 · What-If Simulator',
          caption:
            'Modules C & D: Heavy Monsoon 5 PM stress-test, waterlogging radar (Milan Subway, Hindmata), P90 bounds, and ranked mitigation tips.',
        },
      ],
      portals: [
        {
          id: 'macro-qpso',
          role: 'Macro-QPSO City Assignment',
          audience: 'Tier 1 · Global Search',
          summary:
            'Assigns stops across the city graph with delta-potential quantum tunneling and dynamic β-annealing (1.0 → 0.4) modulated by traffic volatility.',
        },
        {
          id: 'micro-qaoa',
          role: 'Micro-QAOA Local Refinement',
          audience: 'Tier 2 · <= 64 Qubits',
          summary:
            'Compiles dense clusters (4–8 stops within <= 2.0 km) into a QUBO TSP Hamiltonian (p=2 depth, COBYLA, 1,024 shots) on Qiskit Aer / IBM Quantum Runtime with NN fallback.',
        },
        {
          id: 'fitness-5',
          role: '5-Term Multi-Objective Fitness',
          audience: 'Pareto Archive Balance',
          summary:
            'Simultaneously balances Travel Time (0.35), Physical Distance (0.15), Thermodynamic Energy (0.25), and Driver Cognitive Strain (0.25).',
        },
        {
          id: 'eco-turn',
          role: 'Closed-Loop EV/ICE Physics & Equity',
          audience: 'FleetEnergy + TurnAnalyzer',
          summary:
            'Models 55% EV regen capture, 1.8 kW HVAC crawl draw, India left-hand-drive unprotected right-turn penalties, and Gini <= 0.15 workload caps.',
        },
      ],
      pillars: [
        {
          number: '01',
          tag: 'Module A · Delay Engine',
          title: 'Weather & Festive Disruption Modeling',
          description:
            'Applies calibrated Mumbai corridor delay multipliers across Clear, Light Rain, Heavy Monsoon, Heatwave, Ganesh Visarjan, and Diwali Peak regimes.',
        },
        {
          number: '02',
          tag: 'Module B · Equity Guard',
          title: 'Driver Workload Strain Index (WSI)',
          description:
            'Tracks route strain, break deficits, and fleet Gini coefficient (<= 0.15 target) under DPDP Act 2023 safeguards to rebalance high-stress routes.',
        },
        {
          number: '03',
          tag: 'Modules C & D · Resilience',
          title: 'What-If Simulator & Arterial Radar',
          description:
            'Stress-tests EV breakdowns and flood bottlenecks (Milan Subway, Hindmata) with P90 duration bounds and confidence-scored mitigation actions.',
        },
      ],
      benchmarks: [
        {
          id: 'qidre-n25',
          pipeline: 'Small Fleet Scale (N = 25 Stops)',
          method: 'QIDRE QPSO vs Exact ILP (MTZ via PuLP) — README benchmark',
          metrics: [
            '+0.41% optimality gap vs Exact ILP',
            '43.5× faster execution (0.34s vs 14.80s)',
          ],
          latencyOrNote: 'Sub-second near-exact convergence',
        },
        {
          id: 'qidre-n100-n250',
          pipeline: 'Medium & Large Scale (N = 100 / 250)',
          method: 'QIDRE QPSO vs GA & ACO baselines — README benchmark',
          metrics: [
            'N=100: 1.42s vs GA 5.39s (3.80× faster, 11.02% shorter) & ACO 6.80s',
            'N=250: 2.18s vs GA 14.20s & ACO 18.40s',
          ],
          latencyOrNote: 'Pareto archive avoids premature convergence',
        },
        {
          id: 'qidre-qsvr',
          pipeline: 'Tier 2 Traffic Predictor (QSVR)',
          method: 'Quantum Support Vector Regressor + Scikit-learn pipeline — README benchmark',
          metrics: ['R² = 0.941', 'MAE = 1.24 min', 'RMSE = 1.68 min'],
          latencyOrNote: 'Feeds dynamic β-annealing volatility factor',
        },
        {
          id: 'qidre-corridor',
          pipeline: 'BKC → Mumbai Airport T2 Corridor (14.8 km)',
          method: 'Rush-hour corridor case study — README benchmark',
          metrics: [
            '31.8 min (QIDRE QPSO)',
            '34.2 min (Google Routes API v2)',
            '37.9 min (Classical A*)',
          ],
          latencyOrNote: 'Benchmarks cited from README; frontend view kept illustrative figures',
        },
      ],
      tools: [
        {
          number: '01',
          category: '9,626 Nodes · 21,458 Edges',
          name: 'BKC (Bandra Kurla Complex)',
          summary:
            'Primary commercial dispatch hub with live TomTom corridor weights and arterial connector radar.',
        },
        {
          number: '02',
          category: '8,489 Nodes · 18,797 Edges',
          name: 'Andheri West & East',
          summary:
            'Dense suburban grid stress-tested against subway flooding and rush-hour right-turn congestion.',
        },
        {
          number: '03',
          category: '6,252 Nodes · 13,902 Edges',
          name: 'Lower Parel',
          summary:
            'High-density business district incorporating Hindmata / Currey Rd monsoon delay calibration.',
        },
        {
          number: '04',
          category: '5,938 Nodes · 13,314 Edges',
          name: 'Borivali',
          summary:
            'Northwestern arterial zone calibrated for Western Express Highway choke points.',
        },
        {
          number: '05',
          category: '5,351 Nodes · 11,915 Edges',
          name: 'Powai',
          summary:
            'Hilly east-west transit zone exercising EV grade acceleration and 55% regenerative braking capture.',
        },
        {
          number: '06',
          category: '3,625 Nodes · 8,099 Edges',
          name: 'Churchgate',
          summary:
            'South Mumbai heritage grid modeled for narrow last-mile access and tight parking turn penalties.',
        },
      ],
      stackLayers: [
        {
          id: 'frontend',
          label: 'Frontend',
          technologies: [
            'React 19.2',
            'TypeScript 5.8',
            'Vite 8.1',
            'TanStack Router / Query / Start',
            'Tailwind CSS v4',
            'Radix UI',
            'lucide-react',
            'react-hook-form + zod',
            'sonner / vaul / cmdk',
          ],
        },
        {
          id: 'geospatial-charts',
          label: 'Geospatial & Charts',
          technologies: [
            'MapLibre GL 6.11.2',
            'CARTO Dark Matter & Voyager',
            'OpenStreetMap (.graphml)',
            'TomTom HD / Traffic API',
            'Recharts 2.15.4',
          ],
        },
        {
          id: 'backend-async',
          label: 'Backend & Async',
          technologies: [
            'FastAPI',
            'Uvicorn',
            'Pydantic',
            'SSE Streaming (jobs.py)',
            'httpx',
            'aiofiles',
          ],
        },
        {
          id: 'graph-scientific',
          label: 'Graph & Scientific',
          technologies: [
            'NetworkX',
            'OSMnx',
            'NumPy',
            'SciPy (2D KDTree)',
            'Contraction Hierarchies Oracle',
          ],
        },
        {
          id: 'optimization-quantum',
          label: 'Optimization & Quantum',
          technologies: [
            'Custom QPSO + Pareto Archive',
            'Qiskit + Qiskit Aer',
            'qiskit-ibm-runtime',
            'PuLP (Exact ILP MTZ)',
            'GA / ACO / Clarke-Wright',
            'Nearest Neighbor / Classical PSO',
          ],
        },
        {
          id: 'ml-testing',
          label: 'ML, Ops & Testing',
          technologies: [
            'scikit-learn (RandomForest, QSVR)',
            'Mumbai Ops Modules A–D',
            'pytest (25/25 in 14.92s)',
            'ESLint / Oxlint / Prettier',
          ],
        },
      ],
      engineeringStats: [
        {
          id: 'ev-regen',
          value: '55%',
          label: 'EV Regenerative Braking Capture',
          detail: 'Paired with aerodynamic drag, rolling resistance, grade, and 1.8 kW HVAC crawl (<15 km/h)',
        },
        {
          id: 'co2-baseline',
          value: '0.716 vs 2.68',
          label: 'Grid vs Diesel Carbon Baseline',
          detail: 'kg CO₂/kWh (India CEA grid) compared against kg CO₂/L (CMEM diesel LCV)',
        },
        {
          id: 'gini-cap',
          value: 'G ≤ 0.15',
          label: 'Fleet Gini Workload Equity Cap',
          detail: 'Quadratic fitness penalty above 0.15 plus 3.5×(1+congestion) unprotected right-turn strain',
        },
        {
          id: 'mmr-graph',
          value: '39,281',
          label: 'Cached Mumbai Road Nodes',
          detail: '87,485 directed edges across 6 MMR .graphml zones served with zero database overhead',
        },
        {
          id: 'pytest-suite',
          value: '25 / 25',
          label: 'Pytest Suite Passing (14.92s)',
          detail: 'Verified across test_backend.py and test_eco_cognitive_layer.py',
        },
      ],
    },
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
