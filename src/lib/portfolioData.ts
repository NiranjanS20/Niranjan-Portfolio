export interface ExperienceItem {
  id: string
  role: string
  organization: string
  period?: string
  location: string
  bullets: readonly string[]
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
    subtitle: 'Digital Geospatial Intelligence Platform',
    description:
      'Configured backend services and PostgreSQL infrastructure for a geospatial mining intelligence platform, with ML/DL models for prospectivity, production forecasting, and shortfall-risk analysis.',
    featured: true,
    note: 'Mines, meet machine learning.',
    stack: ['PostgreSQL', 'ML/DL models', 'Geospatial data'],
    githubUrl: 'https://github.com/NiranjanS20/MOIL-Intelligence-Platform',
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
  {
    id: 'agrivision',
    name: 'AgriVision',
    description: 'Agriculture project.',
    featured: false,
    note: 'Farm data, getting greener.',
    stack: ['TypeScript'],
    githubUrl: 'https://github.com/NiranjanS20/AgriVision',
  },
  {
    id: 'my-portfolio',
    name: 'My Portfolio',
    description: 'Personal portfolio website.',
    featured: false,
    note: "You're looking at it.",
    stack: ['TypeScript'],
    githubUrl: 'https://github.com/NiranjanS20/My_Portfolio',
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
