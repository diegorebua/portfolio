// Writes one HTML file per address of the site, after `vite build`, so every
// page arrives with its own content, title, description and share image, and
// reads without JavaScript. It also writes the two "not found" pages, the
// sitemap and the redirects of the old addresses.
// Usage: npm run prerender (part of npm run build)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderPage } from '../src/entry-server';
import { LEGACY_REDIRECTS, LOCALES, PATHS, allPagePaths, matchRoute, routeId } from '../src/routes';
import { getPageMeta, renderHead } from '../src/seo';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const template = readFileSync(path.join(dist, 'index.html'), 'utf8');

// The three places of index.html that change from page to page.
const LANG = /<html lang="[^"]*">/;
const HEAD = /<!--app-head-->[\s\S]*?<!--\/app-head-->/;
const ROOT = '<div id="root"><!--app-html--></div>';
if (!LANG.test(template) || !HEAD.test(template) || !template.includes(ROOT)) {
  throw new Error('dist/index.html lost one of the markers the prerender fills in: <html lang>, <!--app-head--> or <!--app-html-->.');
}

function pageHtml(pathname: string): string {
  const meta = getPageMeta(pathname);
  const html = renderPage(pathname);
  // The Content-Security-Policy in public/_headers refuses style attributes.
  if (/\sstyle="/.test(html)) throw new Error(`${pathname} renders a style attribute, which the Content-Security-Policy blocks.`);
  return template
    .replace(LANG, () => `<html lang="${meta.lang}">`)
    // The comments stay: the page rewrites what is between them when it navigates.
    .replace(HEAD, () => `<!--app-head-->\n    ${renderHead(meta)}\n    <!--/app-head-->`)
    .replace(ROOT, () => `<div id="root" data-route="${routeId(matchRoute(pathname))}">${html}</div>`);
}

function write(file: string, content: string) {
  const target = path.join(dist, file);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, content);
}

// "/projetos" becomes projetos.html, which the host serves at /projetos.
const fileFor = (pathname: string) => (pathname === '/' ? 'index.html' : `${pathname.slice(1)}.html`);

const pages = allPagePaths();
for (const pathname of pages) write(fileFor(pathname), pageHtml(pathname));

// Any other address gets the 404.html closest to it: one per language.
const missing = LOCALES.map(locale => `${PATHS[locale].home === '/' ? '' : PATHS[locale].home}/404`);
for (const pathname of missing) write(fileFor(pathname), pageHtml(pathname));

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ...pages.map(pathname => {
    const { canonical, alternates } = getPageMeta(pathname);
    return [
      '  <url>',
      `    <loc>${canonical}</loc>`,
      ...alternates.map(({ hreflang, href }) => `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}"/>`),
      '  </url>',
    ].join('\n');
  }),
  '</urlset>',
  '',
].join('\n');
write('sitemap.xml', sitemap);

write('_redirects', `${LEGACY_REDIRECTS.map(({ from, to }) => `${from} ${to} 301`).join('\n')}\n`);

console.log(`Prerendered ${pages.length} pages, ${missing.length} not-found pages, sitemap.xml and _redirects.`);
