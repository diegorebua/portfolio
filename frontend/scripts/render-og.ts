// Draws the share images of the site (1200 x 630, what a link shows when it is
// pasted in a chat or a social network) into public/og/, one per page and
// language: /og/<page or project slug>-<pt|en>.jpg, the names src/seo.ts
// points to. Texts and pictures come from the same sources as the pages, so
// run it again when a title, a project or a poster changes.
// Requires Google Chrome. Usage: npm run og:render
import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { getProjects } from '../src/content/projects';
import { DICTIONARIES } from '../src/i18n';
import { LOCALES } from '../src/routes';

const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
const outDir = path.join(publicDir, 'og');
const SIZE = { width: 1200, height: 630 };
// The page is never on the network: this origin is answered from public/.
const ORIGIN = 'http://og.local';
const SITE = 'diegorebua.com';
const PORTRAIT = '/assets/profile.webp';

interface Card {
  file: string;
  eyebrow: string;
  title: string;
  /** Second line of the title, in the italic serif of the site. */
  emphasis?: string;
  text: string;
  /** One picture fills the frame; four share it. */
  images: string[];
  portrait?: boolean;
}

const escapeHtml = (value: string) => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const face = (family: string, file: string, weight: string, style = 'normal') =>
  `@font-face { font-family: '${family}'; font-style: ${style}; font-weight: ${weight}; src: url('/fonts/${file}') format('woff2'); }`;

const STYLES = `
  ${face('Instrument Sans', 'instrument-sans-latin.woff2', '400 700')}
  ${face('Instrument Serif', 'instrument-serif-italic-latin.woff2', '400', 'italic')}
  ${face('Inter', 'inter-latin.woff2', '400 800')}
  ${face('JetBrains Mono', 'jetbrains-mono-latin.woff2', '400 600')}
  * { box-sizing: border-box; margin: 0; }
  body {
    width: ${SIZE.width}px; height: ${SIZE.height}px; overflow: hidden;
    display: grid; grid-template-columns: minmax(0, 1fr) 468px; gap: 56px;
    padding: 60px 64px;
    color: #F5F5F3;
    background:
      radial-gradient(760px 520px at 88% 4%, rgba(210, 218, 228, 0.3), transparent 66%),
      linear-gradient(140deg, #17191E 0%, #0A0A0B 62%);
    font-family: 'Inter', sans-serif;
  }
  .copy { display: flex; flex-direction: column; min-width: 0; }
  .brand { display: flex; align-items: center; gap: 18px; font-family: 'Instrument Sans', sans-serif; font-size: 26px; font-weight: 700; letter-spacing: -0.04em; }
  .mark { position: relative; flex: none; width: 54px; height: 48px; }
  .mark i {
    position: absolute; top: 0; left: 5px; width: 44px; height: 28px;
    border: 1.5px solid rgba(244, 247, 251, 0.92); border-radius: 6px;
    background: linear-gradient(135deg, #626A7A 0%, #181B22 100%);
    transform: translateY(var(--y)) rotateX(60deg) rotateZ(45deg);
  }
  .mark i:nth-child(1) { --y: 0px; z-index: 3; }
  .mark i:nth-child(2) { --y: 11px; z-index: 2; border-color: rgba(244, 247, 251, 0.7); }
  .mark i:nth-child(3) { --y: 22px; z-index: 1; border-color: rgba(244, 247, 251, 0.5); }
  .body { margin-block: auto; padding-block: 28px; }
  .eyebrow { margin-bottom: 22px; color: #AAB2BE; font-family: 'JetBrains Mono', monospace; font-size: 19px; letter-spacing: 0.1em; text-transform: uppercase; }
  h1 { font-family: 'Instrument Sans', sans-serif; font-size: var(--title, 92px); font-weight: 700; letter-spacing: -0.065em; line-height: 0.96; }
  h1 em {
    display: block; padding-bottom: 0.08em;
    font-family: 'Instrument Serif', serif; font-size: 0.86em; font-style: italic; font-weight: 400; letter-spacing: -0.02em; line-height: 1.08;
    color: #D2DAE4;
  }
  .text { max-width: 560px; margin-top: 26px; color: #B4B8BF; font-size: 24px; line-height: 1.42; }
  .site { color: #D2DAE4; font-family: 'JetBrains Mono', monospace; font-size: 19px; letter-spacing: 0.08em; }
  .frame {
    position: relative; overflow: hidden; align-self: stretch;
    border: 1px solid rgba(244, 247, 251, 0.28); border-radius: 28px;
    background: #111318;
    box-shadow: 0 30px 70px -30px rgba(0, 0, 0, 0.9);
  }
  .frame img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: 0 0; }
  .frame.is-portrait img { object-position: 50% 18%; filter: grayscale(1); }
  .frame.is-grid { display: grid; grid-template: 1fr 1fr / 1fr 1fr; gap: 1px; background: rgba(244, 247, 251, 0.28); }
  .frame.is-grid img { min-height: 0; }
`;

function cardHtml(card: Card, lang: string): string {
  const longest = Math.max(...card.title.split(' ').map(word => word.length), 0);
  // Long names step down so they never leave the column.
  const titleSize = card.title.length > 18 || longest > 11 ? 68 : card.title.length > 12 ? 80 : 92;
  const frameClass = ['frame', card.portrait ? 'is-portrait' : '', card.images.length > 1 ? 'is-grid' : ''].filter(Boolean).join(' ');
  return `<!DOCTYPE html>
<html lang="${lang}">
<head><meta charset="UTF-8"><style>${STYLES} h1 { --title: ${titleSize}px; }</style></head>
<body>
  <div class="copy">
    <div class="brand"><span class="mark"><i></i><i></i><i></i></span>Diego Rebuá</div>
    <div class="body">
      <p class="eyebrow">${escapeHtml(card.eyebrow)}</p>
      <h1>${escapeHtml(card.title)}${card.emphasis ? `<em>${escapeHtml(card.emphasis)}</em>` : ''}</h1>
      <p class="text">${escapeHtml(card.text)}</p>
    </div>
    <p class="site">${SITE}</p>
  </div>
  <div class="${frameClass}">${card.images.map(source => `<img src="${escapeHtml(source)}" alt="">`).join('')}</div>
</body>
</html>`;
}

function cardsFor(locale: (typeof LOCALES)[number]): Card[] {
  const t = DICTIONARIES[locale];
  const projects = getProjects(locale);
  const pictureOf = (project: (typeof projects)[number]) => project.preview?.poster ?? project.image;
  const total = String(projects.length).padStart(2, '0');
  return [
    { file: `home-${locale}`, eyebrow: t.jobTitle, title: 'Diego Rebuá', text: t.hero.tagline, images: [PORTRAIT], portrait: true },
    { file: `projects-${locale}`, eyebrow: t.projects.eyebrow, title: t.projects.title, text: t.projects.lead, images: projects.slice(0, 4).map(pictureOf) },
    { file: `about-${locale}`, eyebrow: t.about.eyebrow, title: t.about.title, text: t.about.lead, images: [PORTRAIT], portrait: true },
    { file: `contact-${locale}`, eyebrow: t.contact.eyebrow, title: t.contact.title, text: t.contact.lead, images: [PORTRAIT], portrait: true },
    ...projects.map((project, index) => ({
      file: `${project.slug}-${locale}`,
      eyebrow: t.project.eyebrow(String(index + 1).padStart(2, '0'), total),
      title: project.name,
      emphasis: project.tagline,
      text: project.summary,
      images: [pictureOf(project)],
    })),
  ];
}

mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: SIZE, deviceScaleFactor: 1 });
  let html = '';
  await page.route(`${ORIGIN}/**`, route => {
    const { pathname } = new URL(route.request().url());
    if (pathname === '/card') return route.fulfill({ contentType: 'text/html; charset=utf-8', body: html });
    const file = path.join(publicDir, decodeURIComponent(pathname));
    // Nothing outside public/ is ever read, whatever the address says.
    if (!file.startsWith(publicDir) || !existsSync(file)) return route.fulfill({ status: 404, body: '' });
    return route.fulfill({ path: file });
  });
  const missing: string[] = [];
  page.on('response', response => {
    if (response.status() >= 400) missing.push(response.url());
  });

  for (const locale of LOCALES) {
    for (const card of cardsFor(locale)) {
      html = cardHtml(card, DICTIONARIES[locale].htmlLang);
      await page.goto(`${ORIGIN}/card`, { waitUntil: 'load' });
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map(image => image.decode()));
      });
      if (missing.length > 0) throw new Error(`${card.file} asks for files that public/ does not have: ${missing.join(', ')}`);
      const overflow = await page.evaluate(() => {
        const copy = document.querySelector('.copy');
        return copy ? copy.scrollWidth > copy.clientWidth || copy.scrollHeight > copy.clientHeight : true;
      });
      if (overflow) throw new Error(`${card.file}: the text does not fit the image. Shorten it or lower the type size in scripts/render-og.ts.`);
      await page.screenshot({ path: path.join(outDir, `${card.file}.jpg`), type: 'jpeg', quality: 88 });
      console.log(`og/${card.file}.jpg`);
    }
  }
} finally {
  await browser.close();
}
