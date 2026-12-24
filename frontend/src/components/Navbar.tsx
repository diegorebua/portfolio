import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { useIsClient } from '../hooks/useMediaQuery';
import { DICTIONARIES } from '../i18n';
import { prefersReducedMotion } from '../lib/effects';
import { PATHS, matchRoute, pathFor, type PageKey } from '../routes';
import type { Locale } from '../types';

// Three destinations, as the award-winning portfolios keep it. The mark leads home.
const DOCK_PAGES: PageKey[] = ['projects', 'about', 'contact'];
const MENU_PAGES: PageKey[] = ['home', ...DOCK_PAGES];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const isClient = useIsClient();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const dockLinksRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLSpanElement>(null);
  const linkRefs = useRef<Map<PageKey, HTMLAnchorElement>>(new Map());
  const { pathname } = useLocation();

  const match = matchRoute(pathname);
  const { locale } = match;
  const t = DICTIONARIES[locale].nav;
  const paths = PATHS[locale];
  // A project page belongs to the projects item; a missing page to none.
  const activePage: PageKey | undefined = match.key === 'project' ? 'projects' : match.key === 'notFound' ? undefined : match.key;
  const otherLocale: Locale = locale === 'pt' ? 'en' : 'pt';
  const otherPath = pathFor(match, otherLocale);
  const otherLang = DICTIONARIES[otherLocale].htmlLang;

  const moveLensTo = useCallback((target: HTMLAnchorElement | null, immediate = false) => {
    const track = dockLinksRef.current;
    const lens = lensRef.current;
    if (!track || !lens || !target) return;

    const trackRect = track.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    if (!trackRect.width || !targetRect.width) return;

    const x = targetRect.left - trackRect.left;
    const width = targetRect.width;

    if (immediate || prefersReducedMotion()) {
      gsap.set(lens, { x, width, opacity: 1 });
    } else {
      gsap.to(lens, {
        x,
        width,
        opacity: 1,
        duration: 0.48,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
  }, []);

  // The lens rests on the current page. The home has no item, so it fades out there.
  const syncActiveLens = useCallback((immediate = false) => {
    const activeEl = activePage ? linkRefs.current.get(activePage) ?? null : null;
    if (activeEl) {
      moveLensTo(activeEl, immediate);
    } else if (lensRef.current) {
      gsap.to(lensRef.current, { opacity: 0, duration: immediate || prefersReducedMotion() ? 0 : 0.3, overwrite: 'auto' });
    }
  }, [activePage, moveLensTo]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => syncActiveLens(false));
    const desktopQuery = window.matchMedia('(min-width: 64rem)');
    const handleResize = () => {
      syncActiveLens(true);
      if (desktopQuery.matches) setMenuOpen(false);
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', handleResize);
    };
  }, [syncActiveLens]);

  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const overlay = overlayRef.current;
    const trigger = triggerRef.current;
    if (!overlay) return;

    document.documentElement.dataset.menuOpen = 'true';

    // The portal escapes the header's backdrop-filter containing block.
    const background = Array.from(document.querySelectorAll<HTMLElement>('.skip-link, .site-header, main, .site-footer'));
    const previousInert = background.map(element => element.inert);
    background.forEach(element => { element.inert = true; });
    const scrollY = window.scrollY;
    const previousStyle = document.body.style.cssText;
    Object.assign(document.body.style, { position: 'fixed', top: `-${scrollY}px`, width: '100%', overflow: 'hidden' });
    overlay.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true });

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenuOpen(false);
      }
      if (event.key === 'Tab') {
        const items = Array.from(overlay.querySelectorAll<HTMLElement>('button, a[href]'));
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      delete document.documentElement.dataset.menuOpen;
      document.removeEventListener('keydown', handleKey);
      background.forEach((element, index) => { element.inert = previousInert[index]; });
      document.body.style.cssText = previousStyle;
      window.scrollTo({ top: scrollY, behavior: 'instant' });
      trigger?.focus({ preventScroll: true });
    };
  }, [menuOpen]);

  const brand = (
    <>
      <span className="brand-wordmark">DR</span>
      <span className="sr-only">, {t.brand}</span>
    </>
  );
  const languageText = (
    <>
      <span aria-hidden="true">{t.switchCode}</span>
      <span className="sr-only" lang={otherLang}>{t.switchLabel}</span>
    </>
  );

  return (
    <>
      <header className={`site-header${match.key === 'home' ? ' is-home' : ''}`}>
        <div className="container nav-inner">
          <Link
            className="brand glass-island"
            to={paths.home}
            data-glass-surface
            data-magnetic
            data-magnetic-strength="0.25"
          >
            {brand}
          </Link>

          <nav
            className="nav-dock"
            aria-label={t.sections}
            data-glass-surface
          >
            <Link
              className="nav-dock-brand"
              to={paths.home}
              onMouseEnter={() => syncActiveLens(false)}
            >
              {brand}
            </Link>
            <span className="nav-dock-divider" aria-hidden="true" />
            <div
              ref={dockLinksRef}
              className="nav-dock-links"
              onMouseLeave={() => syncActiveLens(false)}
            >
              <span ref={lensRef} className="nav-dock-lens" aria-hidden="true" />
              {DOCK_PAGES.map(page => (
                <Link
                  key={page}
                  to={paths[page]}
                  ref={el => {
                    if (el) linkRefs.current.set(page, el);
                    else linkRefs.current.delete(page);
                  }}
                  onMouseEnter={event => moveLensTo(event.currentTarget, false)}
                  onFocus={event => moveLensTo(event.currentTarget, false)}
                  className={`nav-dock-link${activePage === page ? ' is-active' : ''}`}
                  aria-current={activePage === page ? 'page' : undefined}
                >
                  {t.links[page]}
                </Link>
              ))}
            </div>
            <span className="nav-dock-divider" aria-hidden="true" />
            <Link className="nav-dock-language" to={otherPath} hrefLang={otherLang} onMouseEnter={() => syncActiveLens(false)}>
              {languageText}
            </Link>
          </nav>

          <nav className="nav-actions" aria-label={t.main}>
            <Link className="language-switch glass-island" to={otherPath} hrefLang={otherLang} data-glass-surface>
              {languageText}
            </Link>
            <button
              ref={triggerRef}
              className="menu-button"
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-controls="site-navigation"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              aria-label={t.open}
              data-glass-surface
              data-magnetic
              data-magnetic-strength="0.3"
            >
              <span /><span />
            </button>
          </nav>
        </div>
      </header>
      {isClient && createPortal(
        <div ref={overlayRef} id="site-navigation" className={`overlay-menu${menuOpen ? ' is-open' : ''}`} role="dialog" aria-modal={menuOpen ? true : undefined} aria-label={t.menu} aria-hidden={!menuOpen} inert={!menuOpen}>
          <button className="menu-button overlay-menu-close" type="button" onClick={() => setMenuOpen(false)} aria-label={t.close}><span /><span /></button>
          <nav className="overlay-menu-links" aria-label={t.menuLinks}>
            {MENU_PAGES.map(page => (
              <Link
                key={page}
                to={paths[page]}
                onClick={() => setMenuOpen(false)}
                className={`overlay-menu-link${activePage === page ? ' is-active' : ''}`}
                aria-current={activePage === page ? 'page' : undefined}
              >
                {t.links[page]}
              </Link>
            ))}
            <Link className="overlay-menu-language" to={otherPath} hrefLang={otherLang} lang={otherLang} onClick={() => setMenuOpen(false)}>
              {t.switchLabel}
            </Link>
          </nav>
        </div>, document.body,
      )}
    </>
  );
}
