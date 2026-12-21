
import { Project, Skill, Experience, CapabilityGroup } from './types';

export const PROJECTS: Project[] = [
  {
    id: '1',
    title: 'Nozzle Lab\u00A0— gestão para impressão 3D',
    summary: 'Pedidos, clientes, filamentos e impressoras em um só painel, com indicadores da operação.',
    description: 'Plataforma de gestão para negócios de impressão 3D. Reúne pedidos, clientes, estoque de filamentos, impressoras e despesas em um só lugar, com indicadores para acompanhar a operação.',
    tech: ['React', 'NestJS', 'TypeScript', 'PostgreSQL', 'Prisma', 'Docker'],
    image: '/assets/nozzle/nozzle-1.webp',
    images: ['/assets/nozzle/nozzle-1.webp', '/assets/nozzle/nozzle-2.webp', '/assets/nozzle/nozzle-3.webp', '/assets/nozzle/nozzle-4.webp'],
    link: 'https://nozzle-qmu.pages.dev',
    preview: {
      poster: '/assets/nozzle/preview-poster-4610d3b04d.webp',
      webm: '/assets/nozzle/preview-b5831cc770.webm',
      mp4: '/assets/nozzle/preview-01e5d3b53d.mp4'
    },
    category: 'fullstack'
  },
  {
    id: '2',
    title: 'Dra. Milena Takenaka\u00A0— site odontológico',
    summary: 'Site institucional rápido e responsivo, com foco no agendamento de consultas.',
    description: 'Site institucional para consultório odontológico. Interface rápida, totalmente responsiva e com foco direto no agendamento de consultas. Desenvolvido com Vue 3, TypeScript e containerizado com Docker.',
    tech: ['Vue 3', 'TypeScript', 'Node.js', 'Tailwind CSS', 'Docker'],
    image: '/assets/dramilenatakenaka/dramilenatakenaka.webp',
    link: 'https://dramilenatakenaka.com',
    preview: {
      poster: '/assets/dramilenatakenaka/preview-poster-4f28b95527.webp',
      webm: '/assets/dramilenatakenaka/preview-7a5de9e618.webm',
      mp4: '/assets/dramilenatakenaka/preview-98374f2fd2.mp4'
    },
    category: 'fullstack'
  }
];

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
    summary: 'Não basta ficar bonito no primeiro clique — a interface precisa guiar quem usa, carregar rápido e continuar simples de evoluir.',
    pillars: [
      {
        title: 'Fluxo do usuário',
        detail: 'Antes de abrir código ou prompt, organizo a jornada para quem usa entender o que fazer em segundos.',
      },
      {
        title: 'Estrutura de interface',
        detail: 'Componentes, tokens e animações organizados para o produto crescer sem virar remendo.',
      },
      {
        title: 'Velocidade e responsividade',
        detail: 'Do celular ao desktop largo, cuidando de carregamento, contraste e navegação por teclado.',
      },
    ],
    tools: ['React', 'Vue 3', 'TypeScript', 'Tailwind CSS'],
  },
  {
    id: 'architecture',
    eyebrow: '02 / CAMADA DE DADOS',
    titlePrefix: 'Sistemas e ',
    titleEmphasis: 'Arquitetura',
    summary: 'Código gerado sem arquitetura quebra rápido em produção. Aqui o foco é garantir dados íntegros, contratos claros e manutenção leve.',
    pillars: [
      {
        title: 'Regras e APIs',
        detail: 'Serviços tipados e validados na borda, separando entrada, regra de negócio e acesso a dados.',
      },
      {
        title: 'Modelagem de dados',
        detail: 'Bancos relacionais e NoSQL estruturados para integridade e consultas rápidas quando o uso cresce.',
      },
      {
        title: 'Testes e clareza',
        detail: 'Código legível e testes nos fluxos críticos para evoluir o sistema sem quebrar produção.',
      },
    ],
    tools: ['Node.js', 'NestJS', 'Java', 'Go', 'PostgreSQL', 'MongoDB', 'Prisma'],
  },
  {
    id: 'delivery',
    eyebrow: '03 / CAMADA DE ENTREGA',
    titlePrefix: 'Infraestrutura e ',
    titleEmphasis: 'IA',
    summary: 'Uso IA como alavanca dentro de um processo disciplinado — com revisão técnica, ambiente padronizado e deploy previsível.',
    pillars: [
      {
        title: 'Engenharia com IA',
        detail: 'Uso agentes e automações para prototipar e acelerar entregas, mantendo arquitetura, segurança e revisão sob critério humano.',
      },
      {
        title: 'Ambiente com Docker',
        detail: 'Containers padronizados para o sistema rodar igual no desenvolvimento, nos testes e no servidor.',
      },
      {
        title: 'Deploy e operação',
        detail: 'Publicação em nuvem e edge com baixa latência, estabilidade e manutenção simples.',
      },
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

export const BIO = "Desenvolvedor Full Stack. Comecei no suporte técnico, onde aprendi na prática como usuários reais lidam com sistemas e onde os problemas acontecem, e migrei para a engenharia de software. Hoje construo aplicações completas: desenho bancos de dados em PostgreSQL, crio APIs em Node.js e Java, e desenvolvo interfaces rápidas e responsivas com React e Vue. Código limpo, testado e direto ao ponto.";

export const EMAIL = "diegorebua@gmail.com";
