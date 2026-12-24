import ArrowIcon from './ArrowIcon';
import { Link, useLocation } from 'react-router-dom';
import { SOCIAL_LINKS } from '../constants';
import { getProjectBySlug } from '../content/projects';
import { useIsClient } from '../hooks/useMediaQuery';
import { DICTIONARIES } from '../i18n';
import type { FooterPrompt } from '../i18n/dictionary';
import { PATHS, matchRoute, projectPath, type PageKey } from '../routes';

// The footer invites to the next page of the visit, ending back at the start.
const NEXT_PAGE: Record<PageKey | 'notFound', PageKey> = {
  home: 'projects',
  projects: 'about',
  about: 'contact',
  contact: 'home',
  notFound: 'home',
};

const position = (value: number) => String(value).padStart(2, '0');

export default function Footer() {
  const { pathname } = useLocation();
  // The year comes from the visitor's clock, so the HTML written at build time
  // leaves it out instead of going stale every January.
  const isClient = useIsClient();
  const match = matchRoute(pathname);
  const { locale } = match;
  const t = DICTIONARIES[locale];
  const found = match.key === 'project' && match.slug ? getProjectBySlug(locale, match.slug) : undefined;
  const page = match.key === 'project' ? 'notFound' : match.key;

  // A project page leads to the next project instead.
  const prompt: FooterPrompt = found
    ? { eyebrow: t.project.next(position(((found.index + 1) % found.total) + 1), position(found.total)), lineOne: found.next.name, emphasis: found.next.tagline }
    : t.footer.prompts[page];
  const to = found ? projectPath(locale, found.next.slug) : PATHS[locale][NEXT_PAGE[page]];

  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div>
          <p className="eyebrow">{prompt.eyebrow}</p>
          <Link className="footer-title" to={to}>
            {prompt.lineOne}
            <br />
            {prompt.lineTwoPrefix}
            <em className="editorial-serif">{prompt.emphasis}</em>{' '}
            <span aria-hidden="true"><ArrowIcon /></span>
          </Link>
        </div>
      </div>
      <div className="container footer-bottom layout-cluster">
        <span>© {isClient ? `${new Date().getFullYear()} ` : ''}Diego Rebuá</span>
        <span className="footer-credit">{t.footer.credit}</span>
        <div className="footer-socials">
          <a href={SOCIAL_LINKS.github} target="_blank" rel="noopener noreferrer">GitHub <ArrowIcon /></a>
          <a href={SOCIAL_LINKS.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowIcon /></a>
          <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noopener noreferrer">Instagram <ArrowIcon /></a>
        </div>
      </div>
    </footer>
  );
}
