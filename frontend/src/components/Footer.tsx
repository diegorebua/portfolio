import ArrowIcon from './ArrowIcon';
import ClosingSignature from './ClosingSignature';
import { Link, useLocation } from 'react-router-dom';
import { SOCIAL_LINKS } from '../constants';
import { getProjectBySlug } from '../content/projects';
import { useIsClient } from '../hooks/useIsClient';
import { DICTIONARIES } from '../i18n';
import type { FooterPrompt, PromptKey } from '../i18n/dictionary';
import { PATHS, matchRoute, projectPath, type PageKey, type RouteMatch } from '../routes';

// The footer invites to the next page of the visit. Contact is the last one: it
// closes with a signature instead.
const NEXT_PAGE: Record<PromptKey, PageKey> = {
  home: 'projects',
  projects: 'about',
  about: 'contact',
  notFound: 'home',
};

const position = (value: number) => String(value).padStart(2, '0');

function NextPage({ match }: { match: RouteMatch }) {
  const { locale } = match;
  const t = DICTIONARIES[locale];
  const found = match.key === 'project' && match.slug ? getProjectBySlug(locale, match.slug) : undefined;
  const page: PromptKey = match.key === 'project' || match.key === 'contact' ? 'notFound' : match.key;

  // A project page leads to the next project instead.
  const prompt: FooterPrompt = found
    ? { eyebrow: t.project.next(position(((found.index + 1) % found.total) + 1), position(found.total)), lineOne: found.next.name, emphasis: found.next.tagline }
    : t.footer.prompts[page];
  const to = found ? projectPath(locale, found.next.slug) : PATHS[locale][NEXT_PAGE[page]];

  return (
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
  );
}

export default function Footer() {
  const { pathname } = useLocation();
  // The year comes from the visitor's clock, so the HTML written at build time
  // leaves it out instead of going stale every January.
  const isClient = useIsClient();
  const match = matchRoute(pathname);
  const t = DICTIONARIES[match.locale];
  const isLastPage = match.key === 'contact';

  return (
    <footer className={`site-footer${isLastPage ? ' site-footer--closing' : ''}`}>
      {isLastPage ? <ClosingSignature /> : <NextPage match={match} />}
      <div className="container footer-bottom layout-cluster">
        <span>© {isClient ? `${new Date().getFullYear()} ` : ''}Diego Rebuá</span>
        <span className="footer-credit">{t.footer.credit}</span>
        {isLastPage ? (
          // The networks are listed right above on this page.
          <Link className="footer-link" to={PATHS[match.locale].projects}>{t.footer.closing.projects} <ArrowIcon direction="right" /></Link>
        ) : (
          <div className="footer-socials">
            <a href={SOCIAL_LINKS.github} target="_blank" rel="noopener noreferrer">GitHub <ArrowIcon /></a>
            <a href={SOCIAL_LINKS.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowIcon /></a>
            <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noopener noreferrer">Instagram <ArrowIcon /></a>
          </div>
        )}
      </div>
    </footer>
  );
}
