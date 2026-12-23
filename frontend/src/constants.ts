
import { Project, Skill, Experience, CapabilityGroup } from './types';

export const PROJECTS: Project[] = [
  {
    id: '1',
    title: 'Nozzle Lab\u00A0— gestão para impressão 3D',
    summary: 'Pedidos, clientes, filamentos e impressoras em um só painel, com indicadores da operação.',
    tech: ['React', 'NestJS', 'TypeScript', 'PostgreSQL', 'Prisma', 'Docker'],
    image: '/assets/nozzle/nozzle-1.webp',
    images: ['/assets/nozzle/nozzle-1.webp', '/assets/nozzle/nozzle-2.webp', '/assets/nozzle/nozzle-3.webp', '/assets/nozzle/nozzle-4.webp'],
    link: 'https://nozzle-qmu.pages.dev',
    preview: {
      poster: '/assets/nozzle/preview-poster-4610d3b04d.webp',
      webm: '/assets/nozzle/preview-76af5ee059.webm',
      mp4: '/assets/nozzle/preview-2313aeff63.mp4'
    },
    category: 'fullstack'
  },
  {
    id: '2',
    title: 'Dra. Milena Takenaka\u00A0— site odontológico',
    summary: 'Site institucional rápido e responsivo, com foco no agendamento de consultas.',
    tech: ['Vue 3', 'TypeScript', 'Node.js', 'Tailwind CSS', 'Docker'],
    image: '/assets/dramilenatakenaka/dramilenatakenaka.webp',
    link: 'https://dramilenatakenaka.com',
    preview: {
      poster: '/assets/dramilenatakenaka/preview-poster-0c47ef3f2e.webp',
      webm: '/assets/dramilenatakenaka/preview-c70b373121.webm',
      mp4: '/assets/dramilenatakenaka/preview-1acbfa139b.mp4'
    },
    category: 'fullstack'
  },
  {
    id: '3',
    title: 'IX JOUNISO\u00A0— jornada odontológica',
    summary: 'Site de divulgação da Jornada Odontológica da Universidade de Sorocaba, com programação, ingressos e contagem regressiva.',
    tech: ['React', 'JavaScript', 'GSAP', 'WebGL', 'Vite', 'Docker'],
    image: '/assets/ix-jouniso/ix-jouniso.webp',
    link: 'https://ix-jouniso.diegorebua.workers.dev',
    preview: {
      poster: '/assets/ix-jouniso/preview-poster-e45733fb0b.webp',
      webm: '/assets/ix-jouniso/preview-8d04945ece.webm',
      mp4: '/assets/ix-jouniso/preview-7f236b80ad.mp4'
    },
    category: 'frontend'
  },
  {
    id: '4',
    title: 'Rancho Caçador\u00A0— ovos caipira',
    summary: 'Passeio 3D por um rancho produtor de ovos em Taquarivaí-SP, com pedido montado na página e enviado pelo WhatsApp.',
    tech: ['React', 'TypeScript', 'Three.js', 'GSAP', 'Tailwind CSS', 'Docker'],
    image: '/assets/rancho-cacador/rancho-cacador.webp',
    link: 'https://rancho-cacador.diegorebua.workers.dev',
    preview: {
      poster: '/assets/rancho-cacador/preview-poster-fa38876344.webp',
      webm: '/assets/rancho-cacador/preview-2dfd923f11.webm',
      mp4: '/assets/rancho-cacador/preview-5667f31e93.mp4'
    },
    category: 'frontend'
  }
];

// Shown on the home, in this order. The projects page lists all of them.
const FEATURED_PROJECT_IDS = ['4', '1'];
export const FEATURED_PROJECTS: Project[] = FEATURED_PROJECT_IDS.flatMap(id => PROJECTS.filter(project => project.id === id));

export const SKILLS: Skill[] = [
  { name: 'Java', icon: '/assets/tech-icons/java.svg', category: 'language', roleTag: 'Backend' },
  { name: 'Node.js', icon: '/assets/tech-icons/nodejs.svg', category: 'framework', roleTag: 'APIs' },
  { name: 'TypeScript', icon: '/assets/tech-icons/typescript.svg', category: 'language', roleTag: 'Full Stack' },
  { name: 'JavaScript', icon: '/assets/tech-icons/javascript.svg', category: 'language', roleTag: 'Frontend' },
  { name: 'React', icon: '/assets/tech-icons/react.svg', category: 'framework', roleTag: 'Frontend' },
  { name: 'Vue', icon: '/assets/tech-icons/vuejs.svg', category: 'framework', roleTag: 'Frontend' },
  { name: 'Docker', icon: '/assets/tech-icons/docker.svg', category: 'tool', roleTag: 'Deploy' },
  { name: 'PostgreSQL', icon: '/assets/tech-icons/postgresql.svg', category: 'tool', roleTag: 'Banco' },
];

export const CAPABILITIES: CapabilityGroup[] = [
  {
    id: 'interface',
    eyebrow: '01 / CAMADA VISUAL',
    titlePrefix: 'Produto e ',
    titleEmphasis: 'Interface',
    summary: 'Interfaces que guiam quem usa, carregam rápido e são simples de evoluir.',
    pillars: [
      'Jornada clara antes do código',
      'Componentes e tokens organizados',
      'Rápido do celular ao desktop',
    ],
    tools: ['React', 'Vue 3', 'TypeScript', 'Tailwind CSS'],
  },
  {
    id: 'architecture',
    eyebrow: '02 / CAMADA DE DADOS',
    titlePrefix: 'Sistemas e ',
    titleEmphasis: 'Arquitetura',
    summary: 'Dados íntegros, contratos claros e manutenção leve.',
    pillars: [
      'APIs tipadas e validadas na borda',
      'Modelagem relacional e NoSQL',
      'Testes nos fluxos críticos',
    ],
    tools: ['Node.js', 'NestJS', 'Java', 'Go', 'PostgreSQL', 'MongoDB', 'Prisma'],
  },
  {
    id: 'delivery',
    eyebrow: '03 / CAMADA DE ENTREGA',
    titlePrefix: 'Infraestrutura e ',
    titleEmphasis: 'IA',
    summary: 'IA como alavanca, com revisão técnica e deploy previsível.',
    pillars: [
      'Agentes de IA com revisão humana',
      'Ambiente padronizado em Docker',
      'Publicação em nuvem e edge',
    ],
    tools: ['Workflows com IA', 'Docker', 'AWS', 'Cloudflare', 'CI/CD'],
  },
];

export const EXPERIENCES: Experience[] = [
  {
    company: 'Suprema Gaming',
    role: 'Desenvolvedor Júnior',
    period: 'jun 2025 - presente',
    description: [
      'Desenvolvimento full stack de novas funcionalidades e plataformas com Node.js, Vue.js, React e Go.',
      'Modelagem de dados e queries otimizadas em bancos relacionais (PostgreSQL) e não-relacionais (MongoDB).',
      'Configuração de containers Docker para desenvolvimento e deploy, além de gerenciamento de infraestrutura AWS.',
    ]
  },
  {
    company: 'Suprema Gaming',
    role: 'Estagiário',
    period: 'fev 2025 - jun 2025',
    description: [
      'Suporte técnico especializado a usuários e sustentação de infraestrutura interna.',
      'Apoio à equipe de desenvolvimento na implementação de novas rotinas em sistemas internos.',
    ]
  },
];

export const BIO = "Sou desenvolvedor full stack. Comecei no suporte técnico, onde aprendi como as pessoas usam os sistemas e onde os problemas aparecem. Hoje construo aplicações completas, do banco de dados à interface, fáceis de usar e de manter.";

export const EMAIL = "diegorebua@gmail.com";
