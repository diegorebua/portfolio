import { SITE_URL, SOCIAL_LINKS } from './constants';
import { getProjectBySlug } from './content/projects';
import { DICTIONARIES } from './i18n';
import { LOCALES, matchRoute, pathFor } from './routes';

export interface PageMeta {
  title: string;
  description: string;
  lang: string;
  ogLocale: string;
  ogLocaleAlternates: string[];
  canonical: string;
  alternates: Array<{ hreflang: string; href: string }>;
  image: string;
  imageAlt: string;
  /** False for the page that answers addresses that do not exist. */
  indexable: boolean;
  /** The portrait is the largest image of these pages: fetch it early. */
  preloadPortrait: boolean;
  jsonLd: object[];
}

const AUTHOR = 'Diego Rebuá';
const PERSON_ID = `${SITE_URL}/#person`;

const absolute = (path: string) => `${SITE_URL}${path}`;

/** Title, description, share image and structured data of one address. */
export function getPageMeta(pathname: string): PageMeta {
  const match = matchRoute(pathname);
  const { locale } = match;
  const t = DICTIONARIES[locale];
  const found = match.key === 'project' && match.slug ? getProjectBySlug(locale, match.slug) : undefined;
  const text = found
    ? { title: t.projectTitle(found.project.name, found.project.tagline), description: found.project.intro }
    : t.meta[match.key === 'project' ? 'notFound' : match.key];
  const imageName = found ? found.project.slug : match.key === 'notFound' ? 'home' : match.key;

  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': PERSON_ID,
    name: AUTHOR,
    url: absolute('/'),
    image: absolute('/assets/profile.webp'),
    jobTitle: t.jobTitle,
    address: { '@type': 'PostalAddress', addressLocality: 'São Paulo', addressCountry: 'BR' },
    sameAs: Object.values(SOCIAL_LINKS),
  };
  const jsonLd: object[] = [];
  if (match.key === 'home') {
    jsonLd.push(person, {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: AUTHOR,
      url: absolute('/'),
      inLanguage: LOCALES.map(code => DICTIONARIES[code].htmlLang),
      author: { '@id': PERSON_ID },
    });
  }
  if (match.key === 'about') jsonLd.push(person);
  if (found) {
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name: found.project.name,
      description: found.project.intro,
      url: found.project.link,
      dateCreated: found.project.year,
      inLanguage: t.htmlLang,
      keywords: found.project.stack.join(', '),
      creator: { '@id': PERSON_ID, '@type': 'Person', name: AUTHOR },
    });
  }

  return {
    ...text,
    lang: t.htmlLang,
    ogLocale: t.ogLocale,
    ogLocaleAlternates: LOCALES.filter(code => code !== locale).map(code => DICTIONARIES[code].ogLocale),
    canonical: absolute(pathFor(match, locale)),
    alternates: [
      ...LOCALES.map(code => ({ hreflang: DICTIONARIES[code].htmlLang, href: absolute(pathFor(match, code)) })),
      { hreflang: 'x-default', href: absolute(pathFor(match, 'pt')) },
    ],
    image: absolute(`/og/${imageName}-${locale}.jpg`),
    imageAlt: text.title,
    indexable: match.key !== 'notFound',
    preloadPortrait: match.key === 'home' || match.key === 'about',
    jsonLd,
  };
}

const escapeHtml = (value: string) => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

/** The tags of <head> that change from page to page, for the prerendered HTML. */
export function renderHead(meta: PageMeta): string {
  const tag = (name: string, attributes: Record<string, string>) =>
    `<${name} ${Object.entries(attributes).map(([key, value]) => `${key}="${escapeHtml(value)}"`).join(' ')}>`;
  const lines = [
    `<title>${escapeHtml(meta.title)}</title>`,
    tag('meta', { name: 'description', content: meta.description }),
    tag('meta', { name: 'author', content: AUTHOR }),
    ...(meta.indexable ? [tag('link', { rel: 'canonical', href: meta.canonical })] : [tag('meta', { name: 'robots', content: 'noindex' })]),
    ...(meta.indexable ? meta.alternates.map(({ hreflang, href }) => tag('link', { rel: 'alternate', hreflang, href })) : []),
    tag('meta', { property: 'og:type', content: 'website' }),
    tag('meta', { property: 'og:site_name', content: AUTHOR }),
    tag('meta', { property: 'og:title', content: meta.title }),
    tag('meta', { property: 'og:description', content: meta.description }),
    tag('meta', { property: 'og:url', content: meta.canonical }),
    tag('meta', { property: 'og:locale', content: meta.ogLocale }),
    ...meta.ogLocaleAlternates.map(content => tag('meta', { property: 'og:locale:alternate', content })),
    tag('meta', { property: 'og:image', content: meta.image }),
    tag('meta', { property: 'og:image:width', content: '1200' }),
    tag('meta', { property: 'og:image:height', content: '630' }),
    tag('meta', { property: 'og:image:alt', content: meta.imageAlt }),
    tag('meta', { name: 'twitter:card', content: 'summary_large_image' }),
    tag('meta', { name: 'twitter:title', content: meta.title }),
    tag('meta', { name: 'twitter:description', content: meta.description }),
    tag('meta', { name: 'twitter:image', content: meta.image }),
    ...(meta.preloadPortrait ? [tag('link', { rel: 'preload', href: '/assets/profile.webp', as: 'image', type: 'image/webp', fetchpriority: 'high' })] : []),
    // "<" is escaped so a text can never close the script element.
    ...meta.jsonLd.map(data => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`),
  ];
  return lines.join('\n    ');
}

/**
 * Makes <head> belong to the page on screen after a navigation: title,
 * description, canonical address, languages, share tags and structured data.
 * The build leaves two comments around those tags, and what sits between them
 * is written again from the same source.
 */
export function applyPageMeta(meta: PageMeta) {
  // Titles are unique, so a matching one means this head is already the page's.
  if (document.title === meta.title && document.documentElement.lang === meta.lang) return;
  document.title = meta.title;
  document.documentElement.lang = meta.lang;

  const comments = [...document.head.childNodes].filter((node): node is Comment => node.nodeType === Node.COMMENT_NODE);
  const start = comments.find(node => node.data === 'app-head');
  const end = comments.find(node => node.data === '/app-head');
  if (!start || !end) {
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description);
    return;
  }
  const template = document.createElement('template');
  template.innerHTML = renderHead(meta);
  // By now the portrait is already on its way: a late preload would only warn.
  template.content.querySelectorAll('link[rel="preload"]').forEach(link => link.remove());
  const range = document.createRange();
  range.setStartAfter(start);
  range.setEndBefore(end);
  range.deleteContents();
  range.insertNode(template.content);
}
