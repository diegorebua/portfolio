import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { FEATURED_PROJECTS, PROJECTS, SKILLS } from './constants';

const routes = [
  { path: '/', headingId: 'home-title', heading: 'Diego' },
  { path: '/sobre', headingId: 'about-title', heading: 'Sobre mim' },
  { path: '/atuacao', headingId: 'capabilities-title', heading: 'Atuação' },
  { path: '/projetos', headingId: 'projects-title', heading: 'Projetos' },
  { path: '/trajetoria', headingId: 'experience-title', heading: 'Trajetória' },
  { path: '/contato', headingId: 'contact-title', heading: 'Vamos conversar' },
];

for (const { path, headingId, heading } of routes) {
  test(`${path} renders its page and navigation`, () => {
    const html = renderToStaticMarkup(<StaticRouter location={path}><App /></StaticRouter>);
    assert.ok(html.includes(`<h1 id="${headingId}"`));
    assert.ok(html.includes(heading));
    assert.ok(html.includes('Navegação principal'));
  });
}

test('home shows only the featured projects, in order', () => {
  const html = renderToStaticMarkup(<StaticRouter location="/"><App /></StaticRouter>);
  const titles = [...html.matchAll(/<h3>(.*?)<\/h3>/g)].map(([, title]) => title);
  assert.deepEqual(titles, FEATURED_PROJECTS.map(({ title }) => title));
  assert.equal(titles.length, 2);
});

test('portfolio references valid local assets and project links', () => {
  assert.equal(new Set(PROJECTS.map(({ id }) => id)).size, PROJECTS.length);

  const assets = [
    ...PROJECTS.flatMap(({ image, images }) => [image, ...(images ?? [])]),
    ...PROJECTS.flatMap(({ preview }) => (preview ? [preview.poster, preview.poster.replace(/\.webp$/, '-640.webp'), preview.webm, preview.mp4] : [])),
    ...SKILLS.map(({ icon }) => icon),
  ];

  for (const asset of assets) {
    assert.ok(asset.startsWith('/assets/'), `Unexpected asset path: ${asset}`);
    assert.ok(existsSync(fileURLToPath(new URL(`../public${asset}`, import.meta.url))), `Missing asset: ${asset}`);
  }

  for (const project of PROJECTS) {
    assert.ok(project.link && new URL(project.link).protocol === 'https:', `Invalid project link: ${project.title}`);
  }
});
