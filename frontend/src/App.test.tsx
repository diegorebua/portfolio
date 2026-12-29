import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { EMAIL, SOCIAL_LINKS } from './constants';
import { PROJECTS, getFeaturedProjects, getProjectBySlug, getProjects } from './content/projects';
import { renderPage } from './entry-server';
import { DICTIONARIES } from './i18n';
import { ABOUT_ANCHORS, LEGACY_REDIRECTS, LOCALES, PATHS, allPagePaths, matchRoute, projectPath, routeId, type PageKey } from './routes';
import { getPageMeta, renderHead } from './seo';

const publicFile = (asset: string) => fileURLToPath(new URL(`../public${asset}`, import.meta.url));

// React writes these characters as entities in the HTML it renders.
const escaped = (text: string) => text.replace(/&/g, '&amp;').replace(/'/g, '&#x27;').replace(/"/g, '&quot;');

const HEADING_IDS: Record<PageKey, string> = {
  home: 'home-title',
  projects: 'projects-title',
  about: 'about-title',
  contact: 'contact-title',
};

for (const locale of LOCALES) {
  const t = DICTIONARIES[locale];

  for (const page of Object.keys(HEADING_IDS) as PageKey[]) {
    const path = PATHS[locale][page];
    test(`${path} renders its page, in its language, with the three-item menu`, () => {
      const html = renderPage(path);
      assert.ok(html.includes(`<h1 id="${HEADING_IDS[page]}"`));
      assert.ok(html.includes(`aria-label="${escaped(t.nav.main)}"`));
      for (const item of ['projects', 'about', 'contact'] as const) {
        assert.ok(html.includes(`href="${PATHS[locale][item]}"`), `Missing menu link to ${item}`);
      }
      assert.ok(html.includes(escaped(t.nav.skip)), 'Missing the skip link');
    });
  }

  test(`${PATHS[locale].home} shows only the featured projects, in order`, () => {
    const html = renderPage(PATHS[locale].home);
    const titles = [...html.matchAll(/<h3><a [^>]*>(.*?)<\/a><\/h3>/g)].map(([, title]) => title);
    assert.deepEqual(titles, getFeaturedProjects(locale).map(({ title }) => escaped(title)));
    assert.equal(titles.length, 2);
  });

  test(`${PATHS[locale].projects} lists every project with a link to its own page`, () => {
    const html = renderPage(PATHS[locale].projects);
    for (const project of getProjects(locale)) {
      assert.ok(html.includes(escaped(project.title)), `Missing project: ${project.name}`);
      assert.ok(html.includes(`href="${projectPath(locale, project.slug)}"`), `Missing page link: ${project.name}`);
    }
  });

  test(`${PATHS[locale].about} holds the sections the old pages became`, () => {
    const html = renderPage(PATHS[locale].about);
    const anchors = ABOUT_ANCHORS[locale];
    assert.ok(html.includes(`id="${anchors.capabilities}"`));
    assert.ok(html.includes(`id="${anchors.experience}"`));
    for (const group of t.capabilities) assert.ok(html.includes(escaped(group.titleEmphasis)), `Missing capability: ${group.id}`);
    for (const experience of t.about.experience.items) assert.ok(html.includes(escaped(experience.role)), `Missing role: ${experience.role}`);
  });

  test(`${PATHS[locale].contact} lists every channel and closes the visit with the signature`, () => {
    const html = renderPage(PATHS[locale].contact);
    const links = [...html.matchAll(/class="channel" href="([^"]+)"/g)].map(match => match[1]);
    assert.deepEqual(links, [`mailto:${EMAIL}`, ...Object.values(SOCIAL_LINKS)], 'The e-mail comes first, then every network');
    for (const { handle, note } of Object.values(t.contact.channels)) {
      for (const text of [handle, note]) assert.ok(html.includes(escaped(text)), `Missing text: ${text}`);
    }
    assert.match(html, new RegExp(`<a class="signature"[^>]* href="${PATHS[locale].home}"`));
    assert.ok(html.includes(escaped(t.footer.closing.thanks)));
    // The hour belongs to the visit: written at build time it would be wrong for everyone.
    assert.ok(html.includes(`>${t.footer.closing.place}</p>`), 'The place must come without the hour');
    assert.ok(!html.includes('class="footer-title"'), 'The last page must not invite to another one');
  });

  for (const entry of PROJECTS) {
    const path = projectPath(locale, entry.slug);
    test(`${path} tells the project and leads to the next one`, () => {
      const found = getProjectBySlug(locale, entry.slug);
      assert.ok(found);
      const html = renderPage(path);
      assert.ok(html.includes('<h1 id="case-title"'));
      for (const text of [found.project.name, found.project.role, found.project.challenge, found.project.solution, ...found.project.highlights]) {
        assert.ok(html.includes(escaped(text)), `Missing text: ${text}`);
      }
      assert.ok(html.includes(`href="${found.project.link}"`), 'Missing the link to the live site');
      assert.ok(html.includes(`href="${projectPath(locale, found.next.slug)}"`), 'Missing the link to the next project');
    });
  }

  for (const path of [`${PATHS[locale].projects}/does-not-exist`, `${PATHS[locale].contact}/extra`]) {
    test(`${path} answers with the not-found page`, () => {
      const html = renderPage(path);
      assert.ok(html.includes('<h1 id="notfound-title"'));
      assert.ok(html.includes(escaped(t.notFound.title)));
      assert.equal(routeId(matchRoute(path)), `404:${locale}`);
    });
  }
}

test('no page renders a style attribute, which the Content-Security-Policy refuses', () => {
  for (const path of [...allPagePaths(), '/404', '/en/404']) {
    assert.doesNotMatch(renderPage(path), /\sstyle="/, `Inline style in ${path}`);
  }
});

test('the first page arrives with nothing over it', () => {
  for (const path of [...allPagePaths(), '/404', '/en/404']) {
    const html = renderPage(path);
    assert.ok(html.includes('<div class="site-shell" data-first-page="true">'), `No entrance in ${path}`);
    assert.ok(html.includes('<div class="curtain" data-phase="idle"'), `Curtain closed in ${path}`);
  }
});

test('every page has its own title, description and share image', () => {
  const pages = allPagePaths().map(path => ({ path, meta: getPageMeta(path) }));
  assert.equal(new Set(pages.map(({ meta }) => meta.title)).size, pages.length, 'Repeated title');
  assert.equal(new Set(pages.map(({ meta }) => meta.description)).size, pages.length, 'Repeated description');
  assert.equal(new Set(pages.map(({ meta }) => meta.canonical)).size, pages.length, 'Repeated canonical address');

  for (const { path, meta } of pages) {
    assert.ok(meta.description.length >= 50 && meta.description.length <= 300, `Description length of ${path}: ${meta.description.length}`);
    assert.equal(meta.alternates.length, LOCALES.length + 1, `Alternates of ${path}`);
    const image = new URL(meta.image).pathname;
    assert.ok(existsSync(publicFile(image)), `Missing share image of ${path}: ${image}`);
    const head = renderHead(meta);
    assert.ok(head.includes('<link rel="canonical"') && head.includes('property="og:image"'), `Incomplete head of ${path}`);
  }

  assert.equal(getPageMeta('/does-not-exist').indexable, false);
  assert.ok(renderHead(getPageMeta('/does-not-exist')).includes('content="noindex"'));
});

test('old addresses lead to pages and sections that exist', () => {
  const sections = Object.values(ABOUT_ANCHORS.pt);
  for (const { from, to } of LEGACY_REDIRECTS) {
    const [path, section] = to.split('#');
    assert.notEqual(matchRoute(path).key, 'notFound', `${from} leads to a missing page: ${to}`);
    if (section !== undefined) assert.ok(sections.includes(section), `${from} leads to a missing section: ${to}`);
    assert.equal(matchRoute(from).key, 'notFound', `${from} is a real page and cannot be redirected`);
  }
});

test('the Docker server answers like the Cloudflare one', () => {
  const nginx = readFileSync(fileURLToPath(new URL('../nginx.conf', import.meta.url)), 'utf8');
  for (const { from, to } of LEGACY_REDIRECTS) {
    assert.ok(nginx.includes(`location = ${from} { return 301 "${to}"; }`), `nginx.conf does not redirect ${from} to ${to}`);
  }
  // Every header of public/_headers, with the same value, wherever it applies.
  const headers = readFileSync(publicFile('/_headers'), 'utf8')
    .split('\n')
    .filter(line => /^\s+\S/.test(line))
    .map(line => line.trim());
  assert.ok(headers.length >= 6, 'public/_headers lost its headers');
  for (const header of new Set(headers)) {
    const name = header.slice(0, header.indexOf(':'));
    const value = header.slice(header.indexOf(':') + 1).trim();
    const expected = headers.filter(line => line === header).length + (name === 'Cache-Control' ? 0 : 2);
    const found = nginx.split(`add_header ${name} "${value}"`).length - 1;
    assert.equal(found, expected, `nginx.conf sends "${name}" ${found} times, expected ${expected}`);
  }
});

test('the browser keeps the project media for a year, but checks the script and the styles on every visit', () => {
  let path = '';
  const kept: RegExp[] = [];
  for (const line of readFileSync(publicFile('/_headers'), 'utf8').split('\n')) {
    if (line.startsWith('/')) path = line.trim();
    // Cloudflare reads "*" as anything and ":name" as one folder or file name.
    if (/^\s+Cache-Control:.*immutable/.test(line)) kept.push(new RegExp(`^${path.replace(/\*/g, '.*').replace(/:\w+/g, '[^/]+')}$`));
  }
  const isKept = (file: string): boolean => kept.some(rule => rule.test(file));
  for (const { image } of PROJECTS) assert.ok(isKept(image), `Not kept: ${image}`);
  // A release renames these two. A server still without them answers 404, and a rule would keep the error too.
  for (const file of ['/assets/index-a1b2c3d4.js', '/assets/index-a1b2c3d4.css']) assert.ok(!isKept(file), `Kept for a year: ${file}`);
});

test('the Content-Security-Policy lets in the analytics script Cloudflare adds to the live pages', () => {
  const header = readFileSync(publicFile('/_headers'), 'utf8')
    .split('\n')
    .map(line => line.trim())
    .find(line => line.startsWith('Content-Security-Policy:'));
  assert.ok(header, 'public/_headers lost its Content-Security-Policy');
  const sourcesOf = (directive: string): string[] =>
    header
      .slice(header.indexOf(':') + 1)
      .split(';')
      .map(part => part.trim().split(/\s+/))
      .find(([name]) => name === directive)
      ?.slice(1) ?? [];
  // The script is not in the build: Cloudflare inserts it on the way out, so a block only shows on the live site.
  assert.ok(sourcesOf('script-src').includes('https://static.cloudflareinsights.com'), 'script-src blocks the analytics script');
  assert.ok(sourcesOf('connect-src').includes('https://cloudflareinsights.com'), 'connect-src blocks the analytics reports');
  assert.ok(sourcesOf('connect-src').includes("'self'"), 'connect-src blocks the reports sent to /cdn-cgi/rum');
});

test('portfolio references valid local assets and project links', () => {
  assert.equal(new Set(PROJECTS.map(({ id }) => id)).size, PROJECTS.length);
  assert.equal(new Set(PROJECTS.map(({ slug }) => slug)).size, PROJECTS.length);

  const assets = [
    ...PROJECTS.flatMap(({ image, images }) => [image, ...(images ?? [])]).flatMap(image => [image, image.replace(/\.webp$/, '-640.webp')]),
    ...PROJECTS.flatMap(({ preview }) => (preview
      ? [preview.poster, preview.poster.replace(/\.webp$/, '-640.webp'), preview.webm, preview.mp4, preview.webmSmall, preview.mp4Small]
      : [])),
  ];

  for (const asset of assets) {
    assert.ok(asset.startsWith('/assets/'), `Unexpected asset path: ${asset}`);
    assert.ok(existsSync(publicFile(asset)), `Missing asset: ${asset}`);
  }

  for (const project of PROJECTS) {
    assert.match(project.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, `Invalid slug: ${project.slug}`);
    assert.equal(new URL(project.link).protocol, 'https:', `Invalid project link: ${project.name}`);
  }
});
