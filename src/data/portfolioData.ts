export interface ProjectItem {
  id: 'project-coffee' | 'project-gaming' | 'project-nextnova' | 'project-puraflow';
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  stack: string[];
  liveUrl: string;
  githubUrl: string | null;
  previewImage: string;
  accentColor: string;
}

export interface TechItem {
  id: string;
  name: string;
  category: string;
  summary: string;
  color: string;
  emblem: 'html' | 'css' | 'js' | 'react' | 'nextjs' | 'ts' | 'git' | 'github';
}

export interface SecretCrystal {
  id: string;
  title: string;
  note: string;
  x: number;
  z: number;
}

export const DEVELOPER_PROFILE = {
  name: 'Ashraf',
  title: 'Front-End Developer',
  tagline: 'Designing responsive, interactive interfaces and expressive web experiences.',
  intro:
    'I am Ashraf, a Front-End Developer focused on building clean, fast, and engaging web applications. This playable 3D island is my way of turning a traditional portfolio into an interactive space you can explore.',
  interests: [
    'Modern component architecture with React & Next.js',
    'Type-safe front-end engineering with TypeScript',
    'Responsive layouts, micro-interactions, and accessible UI craft',
    'Interactive web graphics and spatial user experiences',
  ],
  coreTechnologies: [
    'HTML',
    'CSS',
    'JavaScript',
    'React',
    'Next.js',
    'TypeScript',
    'Git',
    'GitHub',
  ],
};

export const ABOUT_INFO = {
  title: 'About Me',
  subtitle: 'Journey, Craft & Direction',
  journey:
    'My path into front-end development started with curiosity about how websites feel responsive, fluid, and clear. Starting from foundational HTML and CSS, I moved into JavaScript and modern component-driven ecosystems to build complete web applications.',
  interestInWeb:
    'I enjoy bridging visual design and front-end code—making sure every interface feels intentional, readable on every screen size, and genuinely satisfying to interact with.',
  learningProcess:
    'I learn best by building real projects from scratch, shipping live deployments, inspecting what breaks on smaller viewports, and refining code structure as my understanding grows.',
  goals:
    'My goal is to keep growing as a front-end engineer, contribute to thoughtful digital products, and craft web experiences that feel memorable rather than generic.',
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'project-coffee',
    title: 'Coffee Shop',
    subtitle: 'Artisan Cafe & Menu Showcase',
    description:
      'A warm, editorial coffee shop website designed around atmospheric photography, clean menu presentation, and smooth responsive browsing across desktop and mobile.',
    highlights: [
      'Curated brew & pastry menu sections with clear visual hierarchy',
      'Warm color system and responsive layout flow',
      'Deployed live on Vercel',
    ],
    stack: ['HTML', 'CSS', 'JavaScript', 'React'],
    liveUrl: 'https://coffeeshop-six-xi.vercel.app/',
    githubUrl: null,
    previewImage: '/src/assets/images/project_coffee_shop_1795710270818.jpg',
    accentColor: '#d97706',
  },
  {
    id: 'project-gaming',
    title: 'Gaming Website',
    subtitle: 'Interactive Esports & Game Portal',
    description:
      'A high-contrast gaming web experience featuring bold visual framing, featured game showcases, dynamic layout blocks, and kinetic UI accents.',
    highlights: [
      'Dark-surface HUD visual direction with sharp contrast',
      'Responsive game showcase cards and call-to-action sections',
      'Deployed live on Vercel',
    ],
    stack: ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript'],
    liveUrl: 'https://gamingweb-azure.vercel.app/',
    githubUrl: null,
    previewImage: '/src/assets/images/project_gaming_web_1795710270723.jpg',
    accentColor: '#38bdf8',
  },
  {
    id: 'project-nextnova',
    title: 'NextNova',
    subtitle: 'Modern Next.js Web Experience',
    description:
      'A contemporary front-end application built with Next.js, emphasizing crisp typography, modular layout grids, and fast page transitions.',
    highlights: [
      'Component-driven Next.js architecture and clean styling',
      'Structured visual sections for clear content discovery',
      'Deployed live on Vercel',
    ],
    stack: ['Next.js', 'React', 'TypeScript', 'CSS'],
    liveUrl: 'https://nextnova-blush.vercel.app/',
    githubUrl: null,
    previewImage: '/src/assets/images/project_next_nova_1795710271121.jpg',
    accentColor: '#10b981',
  },
  {
    id: 'project-puraflow',
    title: 'PuraFlow',
    subtitle: 'Clean Flow & Modern Web Experience',
    description:
      'A serene, fluid web application focused on clean visual rhythm, smooth section transitions, and responsive modern product presentation.',
    highlights: [
      'Calm aqua-inspired visual palette and crisp layout hierarchy',
      'Smooth responsive cards and interactive navigation flow',
      'Deployed live on Vercel',
    ],
    stack: ['Next.js', 'React', 'TypeScript', 'CSS'],
    liveUrl: 'https://puraflow.vercel.app/',
    githubUrl: null,
    previewImage: '/src/assets/images/project_puraflow_1795711158501.jpg',
    accentColor: '#06b6d4',
  },
];

export const TECHNOLOGIES: TechItem[] = [
  {
    id: 'html',
    name: 'HTML',
    category: 'Markup & Semantics',
    summary: 'Accessible document structure, semantic landmarks, and clean web foundations.',
    color: '#e34f26',
    emblem: 'html',
  },
  {
    id: 'css',
    name: 'CSS',
    category: 'Layout & Styling',
    summary: 'Responsive Grid/Flexbox systems, custom properties, transitions, and visual polish.',
    color: '#264de4',
    emblem: 'css',
  },
  {
    id: 'js',
    name: 'JavaScript',
    category: 'Core Language',
    summary: 'Interactive DOM logic, asynchronous data handling, and dynamic browser behavior.',
    color: '#f7df1e',
    emblem: 'js',
  },
  {
    id: 'react',
    name: 'React',
    category: 'UI Architecture',
    summary: 'Reusable component trees, hooks-based state management, and fluid UI rendering.',
    color: '#61dafb',
    emblem: 'react',
  },
  {
    id: 'nextjs',
    name: 'Next.js',
    category: 'Full-Featured Framework',
    summary: 'Structured routing, optimized assets, and fast production-ready web applications.',
    color: '#f8fafc',
    emblem: 'nextjs',
  },
  {
    id: 'ts',
    name: 'TypeScript',
    category: 'Type Safety',
    summary: 'Predictable interfaces, safer refactoring, and scalable front-end codebases.',
    color: '#3178c6',
    emblem: 'ts',
  },
  {
    id: 'git',
    name: 'Git',
    category: 'Version Control',
    summary: 'Branching workflows, clean commit history, and iterative feature development.',
    color: '#f05032',
    emblem: 'git',
  },
  {
    id: 'github',
    name: 'GitHub',
    category: 'Collaboration & Hosting',
    summary: 'Code hosting, project tracking, and automated deployment pipelines.',
    color: '#a855f7',
    emblem: 'github',
  },
];

export const CONTACT_INFO = {
  email: 'deyilbaby1122@gmail.com',
  githubUrl: 'https://github.com',
  location: 'Available for Front-End Projects & Collaboration',
};

export const SECRET_CRYSTALS: SecretCrystal[] = [
  {
    id: 'secret-bridge',
    title: 'Lagoon Overlook',
    note: 'Discovered on the southern arch bridge connecting Home Plaza and the Project District.',
    x: -24,
    z: 12,
  },
  {
    id: 'secret-cove',
    title: 'Hidden Sunset Cove',
    note: 'You found the quiet sandy cove behind the Project District cliffs.',
    x: -72,
    z: 48,
  },
  {
    id: 'secret-summit',
    title: 'Northeast Ridge Lookout',
    note: 'Great driving! You climbed the winding dirt trail above Technology Park.',
    x: 68,
    z: -68,
  },
  {
    id: 'secret-observatory',
    title: 'Observatory Garden',
    note: 'Hidden behind the About Me rotunda on the northern bluff.',
    x: 18,
    z: -80,
  },
  {
    id: 'secret-harbor',
    title: 'Harbor Pier Beacon',
    note: 'Found out on the timber pier beside the Contact Station lighthouse.',
    x: 78,
    z: 30,
  },
];
