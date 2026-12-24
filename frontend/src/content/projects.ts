import type { Locale, Project, ProjectEntry } from '../types';

// Every statement in the project pages was checked against the project's own
// repository (README, docs, code and git history). The preview paths are
// rewritten by scripts/record-previews.mjs.
export const PROJECTS: ProjectEntry[] = [
  {
    id: '1',
    slug: 'nozzle-lab',
    name: 'Nozzle Lab',
    tagline: { pt: 'gestão para impressão 3D', en: '3D printing management' },
    summary: {
      pt: 'Pedidos, clientes, filamentos e impressoras em um só painel, com indicadores da operação.',
      en: 'Orders, customers, filaments and printers in a single panel, with operational indicators.',
    },
    tech: ['React', 'NestJS', 'TypeScript', 'PostgreSQL', 'Prisma', 'Docker'],
    image: '/assets/nozzle/nozzle-1.webp',
    images: ['/assets/nozzle/nozzle-1.webp', '/assets/nozzle/nozzle-2.webp', '/assets/nozzle/nozzle-3.webp', '/assets/nozzle/nozzle-4.webp'],
    link: 'https://nozzle-qmu.pages.dev',
    preview: {
      poster: '/assets/nozzle/preview-poster-4610d3b04d.webp',
      webm: '/assets/nozzle/preview-76af5ee059.webm',
      mp4: '/assets/nozzle/preview-2313aeff63.mp4',
      webmSmall: '/assets/nozzle/preview-640-ccae485310.webm',
      mp4Small: '/assets/nozzle/preview-640-24e10913b8.mp4',
    },
    category: 'fullstack',
    year: '2026',
    role: { pt: 'Desenvolvimento full stack', en: 'Full stack development' },
    client: {
      pt: 'Produto próprio, para negócios de impressão 3D',
      en: 'Own product, for 3D printing businesses',
    },
    intro: {
      pt: 'Sistema de gestão para negócios de impressão 3D: encomendas, clientes, estoque de filamentos, despesas, impressoras e equipe em um painel, com indicadores financeiros por período.',
      en: 'A management system for 3D printing businesses: orders, customers, filament stock, expenses, printers and team in one panel, with financial indicators by period.',
    },
    challenge: {
      pt: 'Cada empresa só pode ver os próprios dados, e o estoque precisa fechar com o que foi impresso: criar, editar ou excluir uma encomenda altera o saldo de filamento.',
      en: 'Each company may only see its own data, and stock has to match what was printed: creating, editing or deleting an order changes the filament balance.',
    },
    solution: {
      pt: 'Construí um monorepo com SPA em React e API em NestJS, sobre PostgreSQL com Prisma. As encomendas têm tabela, cards e kanban com arraste, e as despesas leem comprovantes por OCR. O login usa JWT, com perfil e permissões por módulo relidos do banco a cada requisição.',
      en: 'I built a monorepo with a React SPA and a NestJS API on PostgreSQL through Prisma. Orders come as a table, cards and a drag-and-drop kanban, and expenses read receipts with OCR. Login uses JWT, with role and per-module permissions re-read from the database on every request.',
    },
    highlights: {
      pt: [
        'Isolamento por empresa em uma extensão do Prisma, que aplica o filtro a partir do contexto da requisição e falha se ele não existir.',
        'Baixa de filamento na mesma transação que cria a encomenda, condicionada a saldo suficiente.',
        'Testes E2E com Playwright do navegador ao PostgreSQL, em ambiente Docker descartável; CI com Gitleaks, lint, testes e build das imagens.',
      ],
      en: [
        'Company isolation in a Prisma extension that applies the filter from the request context and fails when there is none.',
        'Filament is deducted in the same transaction that creates the order, conditional on enough balance.',
        'Playwright E2E tests from the browser to PostgreSQL in a disposable Docker environment; CI with Gitleaks, lint, tests and image builds.',
      ],
    },
    stack: ['React', 'NestJS', 'TypeScript', 'PostgreSQL', 'Prisma', 'Tailwind CSS', 'Docker'],
  },
  {
    id: '2',
    slug: 'dra-milena-takenaka',
    name: 'Dra. Milena Takenaka',
    tagline: { pt: 'site odontológico', en: 'dentistry website' },
    summary: {
      pt: 'Site institucional rápido e responsivo, com foco no agendamento de consultas.',
      en: 'A fast, responsive institutional website focused on booking appointments.',
    },
    tech: ['Vue 3', 'TypeScript', 'Node.js', 'Tailwind CSS', 'Docker'],
    image: '/assets/dramilenatakenaka/dramilenatakenaka.webp',
    link: 'https://dramilenatakenaka.com',
    preview: {
      poster: '/assets/dramilenatakenaka/preview-poster-0c47ef3f2e.webp',
      webm: '/assets/dramilenatakenaka/preview-c70b373121.webm',
      mp4: '/assets/dramilenatakenaka/preview-1acbfa139b.mp4',
      webmSmall: '/assets/dramilenatakenaka/preview-640-dbaba40e4a.webm',
      mp4Small: '/assets/dramilenatakenaka/preview-640-c2c1813e4e.mp4',
    },
    category: 'fullstack',
    year: '2026',
    role: { pt: 'Desenvolvimento front-end', en: 'Front-end development' },
    client: {
      pt: 'Dra. Milena Takenaka, odontologia em Sorocaba-SP',
      en: 'Dra. Milena Takenaka, dentistry in Sorocaba, Brazil',
    },
    intro: {
      pt: 'Site institucional de uma página para a Dra. Milena Takenaka, da área de odontologia em Sorocaba-SP. Apresenta a profissional e os serviços e leva o visitante ao agendamento.',
      en: 'A one-page institutional site for Dra. Milena Takenaka, who works in dentistry in Sorocaba, Brazil. It introduces her and her services and leads visitors to book an appointment.',
    },
    challenge: {
      pt: 'O objetivo é um só: fazer o visitante pedir uma consulta. Para isso o site precisava carregar rápido e funcionar bem a partir de 320 px de largura.',
      en: 'There is one goal: getting visitors to request an appointment. For that the site had to load fast and work well from 320 px wide.',
    },
    solution: {
      pt: 'Construí uma SPA em Vue 3 e TypeScript, estilizada com Tailwind CSS 4 e composta por seções independentes. O formulário de pré-agendamento não grava nada: monta uma mensagem com nome, celular e interesse e abre a conversa no WhatsApp. O deploy é um Worker da Cloudflare que serve os arquivos estáticos.',
      en: 'I built a Vue 3 and TypeScript SPA, styled with Tailwind CSS 4 and composed of independent sections. The pre-booking form stores nothing: it assembles a message with name, phone and interest and opens the conversation on WhatsApp. It is deployed as a Cloudflare Worker that serves the static files.',
    },
    highlights: {
      pt: [
        'Fotos em WebP em várias larguras, via srcset: a principal saiu de um JPEG de 1,6 MB para arquivos de 22 a 100 KB.',
        'Layout mobile-first com tipografia fluida, alvos de toque de pelo menos 44 px e respeito a movimento reduzido.',
        'Worker com fallback de SPA e cache de um ano para arquivos com hash; Docker Compose no desenvolvimento.',
      ],
      en: [
        'WebP photos in several widths via srcset: the main one went from a 1.6 MB JPEG to files of 22 to 100 KB.',
        'Mobile-first layout with fluid type, touch targets of at least 44 px and support for reduced motion.',
        'Worker with SPA fallback and one-year caching for hashed files; Docker Compose for development.',
      ],
    },
    stack: ['Vue 3', 'TypeScript', 'Tailwind CSS', 'Vite', 'Node.js', 'Cloudflare Workers', 'Docker'],
  },
  {
    id: '3',
    slug: 'ix-jouniso',
    name: 'IX JOUNISO',
    tagline: { pt: 'jornada odontológica', en: 'dentistry conference' },
    summary: {
      pt: 'Site de divulgação da Jornada Odontológica da Universidade de Sorocaba, com programação, ingressos e contagem regressiva.',
      en: 'Promotional website for the Dentistry Conference of the University of Sorocaba, with schedule, tickets and a countdown.',
    },
    tech: ['React', 'JavaScript', 'GSAP', 'WebGL', 'Vite', 'Docker'],
    image: '/assets/ix-jouniso/ix-jouniso.webp',
    link: 'https://ix-jouniso.diegorebua.workers.dev',
    preview: {
      poster: '/assets/ix-jouniso/preview-poster-e45733fb0b.webp',
      webm: '/assets/ix-jouniso/preview-8d04945ece.webm',
      mp4: '/assets/ix-jouniso/preview-7f236b80ad.mp4',
      webmSmall: '/assets/ix-jouniso/preview-640-e46ae68277.webm',
      mp4Small: '/assets/ix-jouniso/preview-640-fca8ccb66c.mp4',
    },
    category: 'frontend',
    year: '2026',
    role: { pt: 'Desenvolvimento front-end', en: 'Front-end development' },
    client: {
      pt: 'Comissão organizadora da IX JOUNISO, Universidade de Sorocaba',
      en: 'IX JOUNISO organizing committee, University of Sorocaba',
    },
    intro: {
      pt: 'Site de divulgação da IX JOUNISO, a Jornada Odontológica da Universidade de Sorocaba, de 25 a 27 de outubro de 2027: evento, programação, local e ingressos em uma página.',
      en: 'Promotional site for IX JOUNISO, the dentistry conference of the University of Sorocaba, set for 25–27 October 2027: event, schedule, venue and tickets on a single page.',
    },
    challenge: {
      pt: 'O site precisava divulgar o evento com antecedência, só com o que já estava confirmado: horários, palestrantes e venda de ingressos entram depois.',
      en: 'The site had to promote the event well ahead of time using only what was already confirmed: times, speakers and ticket sales come later.',
    },
    solution: {
      pt: 'Construí o site em React e Vite, com contagem dos dias que faltam e animações em GSAP sobre a rolagem suave do Lenis. O fundo é um shader em WebGL, sem biblioteca 3D, e o tópico Local traz um voo de drone conduzido pela rolagem.',
      en: 'I built the site in React and Vite, with a count of the days left and GSAP animations on top of Lenis smooth scrolling. The background is a WebGL shader with no 3D library, and the venue section features a drone flight driven by the scroll.',
    },
    highlights: {
      pt: [
        'No voo de drone, o vídeo vai inteiro para a memória e a posição da página escolhe o quadro, para a frente e para trás.',
        'Com movimento reduzido ou economia de dados, o vídeo não é baixado: entra uma foto no lugar.',
        'Carregamento sob demanda por rota: GSAP, Lenis e o fundo em WebGL só são baixados com a página que os usa.',
      ],
      en: [
        'For the drone flight, the video is loaded whole into memory and the scroll position picks the frame, forwards and backwards.',
        'With reduced motion or data saver on, the video is never downloaded: a photo takes its place.',
        'Route-level lazy loading: GSAP, Lenis and the WebGL background are only downloaded with the page that uses them.',
      ],
    },
    stack: ['React', 'JavaScript', 'GSAP', 'Lenis', 'WebGL', 'Vite', 'Docker'],
  },
  {
    id: '4',
    slug: 'rancho-cacador',
    name: 'Rancho Caçador',
    tagline: { pt: 'ovos caipira', en: 'free-range eggs' },
    summary: {
      pt: 'Passeio 3D por um rancho produtor de ovos em Taquarivaí-SP, com pedido montado na página e enviado pelo WhatsApp.',
      en: 'A 3D tour of an egg-producing ranch in Taquarivaí, Brazil, with the order assembled on the page and sent over WhatsApp.',
    },
    tech: ['React', 'TypeScript', 'Three.js', 'GSAP', 'Tailwind CSS', 'Docker'],
    image: '/assets/rancho-cacador/rancho-cacador.webp',
    link: 'https://rancho-cacador.diegorebua.workers.dev',
    preview: {
      poster: '/assets/rancho-cacador/preview-poster-fa38876344.webp',
      webm: '/assets/rancho-cacador/preview-2dfd923f11.webm',
      mp4: '/assets/rancho-cacador/preview-5667f31e93.mp4',
      webmSmall: '/assets/rancho-cacador/preview-640-024dff94df.webm',
      mp4Small: '/assets/rancho-cacador/preview-640-44d12faa52.mp4',
    },
    category: 'frontend',
    year: '2026',
    role: { pt: 'Desenvolvimento front-end e 3D', en: 'Front-end and 3D development' },
    client: {
      pt: 'Rancho Caçador, produtor de ovos caipira em Taquarivaí-SP',
      en: 'Rancho Caçador, a free-range egg producer in Taquarivaí, Brazil',
    },
    intro: {
      pt: 'Site de uma página para o Rancho Caçador, produtor de ovos caipira em Taquarivaí-SP: um passeio 3D pelo rancho que termina em pedido pelo WhatsApp.',
      en: 'A one-page site for Rancho Caçador, a free-range egg producer in Taquarivaí, Brazil: a 3D walk through the ranch that ends in a WhatsApp order.',
    },
    challenge: {
      pt: 'A cena 3D divide a tela com textos e botões, e a página existe para o pedido: nenhuma animação pode atrasar ou tapar os botões.',
      en: 'The 3D scene shares the screen with text and buttons, and the page exists to take orders: no animation may delay or cover the order buttons.',
    },
    solution: {
      pt: 'Construí uma página estática em React e TypeScript, sem backend nem coleta de dados: a comanda vira uma mensagem pronta no WhatsApp. Um único canvas transparente fica entre duas camadas de HTML, e a cena é calculada a partir da rolagem, sem estado próprio.',
      en: 'I built a static React and TypeScript page with no backend and no data collection: the order form turns into a ready-to-send WhatsApp message. A single transparent canvas sits between two HTML layers, and the scene is computed from the scroll position, with no state of its own.',
    },
    highlights: {
      pt: [
        'Um relógio de página lê a rolagem uma vez por quadro e entrega os mesmos números ao CSS e ao Three.js.',
        'Modelos esculpidos em TypeScript com campos de distância e exportados em GLB com meshopt, sem arquivo de Blender.',
        'Menos detalhe em aparelhos modestos, resolução que cai quando os quadros atrasam, imagem estática sem WebGL e modo de movimento reduzido.',
      ],
      en: [
        'A page clock reads the scroll once per frame and hands the same numbers to the CSS and to Three.js.',
        'Models sculpted in TypeScript with signed distance fields and exported as meshopt-compressed GLB, with no Blender file.',
        'Lower detail on modest devices, a resolution that drops when frames run late, a static image without WebGL and a reduced-motion mode.',
      ],
    },
    stack: ['React', 'TypeScript', 'Three.js', 'GSAP', 'Lenis', 'Tailwind CSS', 'Docker'],
  },
];

// Shown on the home, in this order. The projects page lists all of them.
const FEATURED_PROJECT_IDS = ['4', '1'];

const translate = (entry: ProjectEntry, locale: Locale): Project => ({
  ...entry,
  title: `${entry.name}\u00A0— ${entry.tagline[locale]}`,
  tagline: entry.tagline[locale],
  summary: entry.summary[locale],
  role: entry.role[locale],
  client: entry.client[locale],
  intro: entry.intro[locale],
  challenge: entry.challenge[locale],
  solution: entry.solution[locale],
  highlights: entry.highlights[locale],
});

export const getProjects = (locale: Locale): Project[] => PROJECTS.map(entry => translate(entry, locale));

export const getFeaturedProjects = (locale: Locale): Project[] => {
  const projects = getProjects(locale);
  return FEATURED_PROJECT_IDS.flatMap(id => projects.filter(project => project.id === id));
};

/** The project of a page address and the one that follows it, wrapping around. */
export function getProjectBySlug(locale: Locale, slug: string) {
  const projects = getProjects(locale);
  const index = projects.findIndex(project => project.slug === slug);
  if (index < 0) return undefined;
  return { project: projects[index], next: projects[(index + 1) % projects.length], index, total: projects.length };
}
