import type { Page } from '@playwright/test';
import { getProjects } from '../../src/content/projects';
import { projectPath } from '../../src/routes';
import { test, expect, routes, ready, assertLayout, visual } from './fixtures';

const PROJECTS = getProjects('pt');

for (const route of routes) {
  test(`${route.name}: page`, async ({ page }, info) => {
    await page.goto(route.path);
    await ready(page);
    await assertLayout(page);
    await visual(page, info, `${route.name}.png`);
  });
}

// From 64rem the header dock replaces the overlay menu and its trigger.
const hasDock = (page: Page) => page.viewportSize()!.width >= 1024;

test('navigation: overlay and keyboard', async ({ page }, info) => {
  await page.goto('/');
  await ready(page);
  if (hasDock(page)) {
    const dock = page.getByRole('navigation', { name: 'Links de seções' });
    await expect(dock).toBeVisible();
    await expect(page.getByRole('button', { name: 'Abrir menu', exact: true })).toBeHidden();
    for (const link of await dock.getByRole('link').all()) await expect(link).toBeInViewport({ ratio: 1 });
    // The mark leads home; the dock holds the three sections and the language.
    await expect(dock.getByRole('link', { name: /início$/ })).toHaveAttribute('href', '/');
    await expect(dock.getByRole('link', { name: 'English version' })).toHaveAttribute('href', '/en');
    await expect(dock.locator('[aria-current="page"]')).toHaveCount(0);
    const contact = dock.getByRole('link', { name: 'Contato', exact: true });
    await contact.focus();
    await expect(contact).toBeFocused();
    await visual(page, info, 'menu.png', false);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/contato$/);
    await expect(contact).toHaveAttribute('aria-current', 'page');
    return;
  }
  await page.getByRole('button', { name: 'Abrir menu', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const size = page.viewportSize()!;
  await expect(dialog).toHaveCSS('width', `${size.width}px`);
  await expect(dialog).toHaveCSS('height', `${size.height}px`);
  await expect(page.locator('body')).toHaveCSS('position', 'fixed');
  for (const link of await dialog.getByRole('link').all()) await expect(link).toBeInViewport({ ratio: 1 });
  await visual(page, info, 'menu.png', false);
  await dialog.getByRole('link', { name: 'Contato', exact: true }).focus();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Fechar menu' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Abrir menu', exact: true })).toBeFocused();
  await expect(page.locator('body')).not.toHaveCSS('position', 'fixed');
});

test('projects: cards show the full details', async ({ page }, info) => {
  await page.goto('/projetos');
  await ready(page);
  const cards = page.locator('.work-card');
  await expect(cards).toHaveCount(PROJECTS.length);
  for (const [index, project] of PROJECTS.entries()) {
    const card = cards.nth(index);
    await expect(card.getByRole('heading', { level: 2 })).toHaveText(project.title);
    await expect(card.getByText(project.summary)).toBeVisible();
    for (const tech of project.tech) await expect(card.getByText(tech, { exact: true })).toBeVisible();
    // The card opens the page of the project, which then leads to the live site.
    await expect(card.getByRole('link').first()).toHaveAttribute('href', projectPath('pt', project.slug));
  }
  // The keyboard focus must stay visible over the screenshot.
  const link = cards.first().getByRole('link').first();
  await link.focus();
  await expect(link).toBeFocused();
  await assertLayout(page);
  await visual(page, info, 'projetos-gallery.png');
});

test('motion: reveal and navigation remain functional', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await ready(page);
  for (let top = 0; top < await page.locator('body').evaluate(body => body.scrollHeight); top += 400) {
    await page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), top);
    // Let IntersectionObserver receive each scroll position.
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  }
  // Every scroll-revealed block must finish visible.
  await expect.poll(() => page.evaluate(() => Array.from(
    document.querySelectorAll('.work-card, .home-projects-action, .footer-title, .footer-bottom'),
    element => getComputedStyle(element).opacity,
  ).filter(opacity => opacity !== '1').length)).toBe(0);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  if (hasDock(page)) {
    await page.getByRole('navigation', { name: 'Links de seções' }).getByRole('link', { name: 'Contato', exact: true }).click();
    await expect(page).toHaveURL(/\/contato$/);
    await expect(page.locator('#contact-title')).toHaveCSS('opacity', '1');
    return;
  }
  await page.getByRole('button', { name: 'Abrir menu', exact: true }).click();
  await expect(page.getByRole('dialog').getByRole('link', { name: 'Contato', exact: true })).toHaveCSS('opacity', '1');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('project page: content, live site and next project', async ({ page }) => {
  const [project, next] = PROJECTS;
  await page.goto(projectPath('pt', project.slug));
  await ready(page);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(project.name);
  await expect(page.getByText(project.challenge)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Visitar o site' })).toHaveAttribute('href', project.link);
  await expect(page.locator('.footer-title')).toHaveAttribute('href', projectPath('pt', next.slug));
  await assertLayout(page);
});

test('languages: the switch keeps the page and missing addresses get the 404', async ({ page }) => {
  await page.goto('/sobre');
  await ready(page);
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await page.goto('/en/about');
  await ready(page);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('About me');
  await page.goto('/endereco-que-nao-existe');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Página não encontrada');
});
