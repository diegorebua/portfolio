import { PROJECTS } from './content/projects';
import type { Locale } from './types';

export type PageKey = 'home' | 'projects' | 'about' | 'contact';
export type RouteKey = PageKey | 'project' | 'notFound';

export const LOCALES: Locale[] = ['pt', 'en'];

// Portuguese lives at the root and English under /en. Project pages hang from
// the projects page of each language and keep the same slug.
export const PATHS: Record<Locale, Record<PageKey, string>> = {
  pt: { home: '/', projects: '/projetos', about: '/sobre', contact: '/contato' },
  en: { home: '/en', projects: '/en/projects', about: '/en/about', contact: '/en/contact' },
};

/** Ids of the sections of the about page that other pages link to. */
export const ABOUT_ANCHORS: Record<Locale, { capabilities: string; experience: string }> = {
  pt: { capabilities: 'atuacao', experience: 'trajetoria' },
  en: { capabilities: 'expertise', experience: 'experience' },
};

// Addresses from before the three-item menu. Also written to dist/_redirects,
// so the host answers them without loading the app.
export const LEGACY_REDIRECTS: Array<{ from: string; to: string }> = [
  { from: '/about', to: PATHS.pt.about },
  { from: '/atuacao', to: `${PATHS.pt.about}#${ABOUT_ANCHORS.pt.capabilities}` },
  { from: '/stack', to: `${PATHS.pt.about}#${ABOUT_ANCHORS.pt.capabilities}` },
  { from: '/skills', to: `${PATHS.pt.about}#${ABOUT_ANCHORS.pt.capabilities}` },
  { from: '/trajetoria', to: `${PATHS.pt.about}#${ABOUT_ANCHORS.pt.experience}` },
  { from: '/experience', to: `${PATHS.pt.about}#${ABOUT_ANCHORS.pt.experience}` },
  { from: '/projects', to: PATHS.pt.projects },
  { from: '/contact', to: PATHS.pt.contact },
];

export interface RouteMatch {
  key: RouteKey;
  locale: Locale;
  slug?: string;
}

const PAGE_KEYS: PageKey[] = ['home', 'projects', 'about', 'contact'];

export const normalizePath = (pathname: string) => pathname.replace(/\/+$/, '') || '/';

export const localeOf = (pathname: string): Locale => (/^\/en(\/|$)/.test(pathname) ? 'en' : 'pt');

export const projectPath = (locale: Locale, slug: string) => `${PATHS[locale].projects}/${slug}`;

export const isLegacyPath = (pathname: string) => {
  const path = normalizePath(pathname);
  return LEGACY_REDIRECTS.some(({ from }) => from === path);
};

export function matchRoute(pathname: string): RouteMatch {
  const path = normalizePath(pathname);
  const locale = localeOf(path);
  const pages = PATHS[locale];
  const key = PAGE_KEYS.find(page => pages[page] === path);
  if (key) return { key, locale };

  const prefix = `${pages.projects}/`;
  if (path.startsWith(prefix)) {
    const slug = path.slice(prefix.length);
    if (PROJECTS.some(project => project.slug === slug)) return { key: 'project', locale, slug };
  }
  return { key: 'notFound', locale };
}

/** The same page in another language. A missing page leads to that language's home. */
export function pathFor(match: RouteMatch, locale: Locale): string {
  if (match.key === 'project' && match.slug) return projectPath(locale, match.slug);
  if (match.key === 'notFound' || match.key === 'project') return PATHS[locale].home;
  return PATHS[locale][match.key];
}

/** What the prerendered page says it is, so the browser knows whether it can reuse the HTML. */
export function routeId(match: RouteMatch): string {
  return match.key === 'notFound' ? `404:${match.locale}` : pathFor(match, match.locale);
}

/** Every address that gets its own HTML file at build time. */
export function allPagePaths(): string[] {
  return LOCALES.flatMap(locale => [
    ...PAGE_KEYS.map(page => PATHS[locale][page]),
    ...PROJECTS.map(project => projectPath(locale, project.slug)),
  ]);
}
