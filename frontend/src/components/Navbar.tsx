import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation } from 'react-router-dom';
import gsap from 'gsap';

const links = [
  { label: 'Início', to: '/' },
  { label: 'Projetos', to: '/projetos' },
  { label: 'Sobre', to: '/sobre' },
  { label: 'Stack', to: '/stack' },
  { label: 'Trajetória', to: '/trajetoria' },
];
const navigationLinks = [...links, { label: 'Contato', to: '/contato' }];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLElement>(null);
  const lensRef = useRef<HTMLSpanElement>(null);
  const linkRefs = useRef<Map<string, HTMLAnchorElement>>(new Map());
  const { pathname } = useLocation();

  const moveLensTo = useCallback((target: HTMLAnchorElement | null, immediate = false) => {
    const dock = dockRef.current;
    const lens = lensRef.current;
    if (!dock || !lens || !target) return;

    const dockRect = dock.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    if (!dockRect.width || !targetRect.width) return;

    const x = targetRect.left - dockRect.left;
    const width = targetRect.width;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (immediate || reduced) {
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

  const syncActiveLens = useCallback((immediate = false) => {
    const activeEl = linkRefs.current.get(pathname) ?? linkRefs.current.get('/') ?? null;
    moveLensTo(activeEl, immediate);
  }, [moveLensTo, pathname]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => syncActiveLens(false));
    const handleResize = () => syncActiveLens(true);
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
    const background = Array.from(document.querySelectorAll<HTMLElement>('.site-header, main, .site-footer'));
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

  return (
    <>
      <header className={`site-header${pathname === '/' ? ' is-home' : ''}`}>
        <div className="container nav-inner">
          <Link
            className="brand glass-island"
            to="/"
            aria-label="Diego Rebuá, início"
            data-glass-surface
            data-magnetic
            data-magnetic-strength="0.25"
          >
            <span className="brand-mark" aria-hidden="true" />
          </Link>

          <nav
            ref={dockRef}
            className="nav-dock"
            aria-label="Links de seções"
            data-glass-surface
            onMouseLeave={() => syncActiveLens(false)}
          >
            <span ref={lensRef} className="nav-dock-lens" aria-hidden="true" />
            {navigationLinks.map(link => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                ref={el => {
                  if (el) linkRefs.current.set(link.to, el);
                  else linkRefs.current.delete(link.to);
                }}
                onMouseEnter={event => moveLensTo(event.currentTarget, false)}
                onFocus={event => moveLensTo(event.currentTarget, false)}
                className={({ isActive }) => `nav-dock-link${isActive ? ' is-active' : ''}`}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <nav className="nav-actions" aria-label="Navegação principal">
            <button
              ref={triggerRef}
              className="menu-button"
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-controls="site-navigation"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              aria-label="Abrir menu"
              data-glass-surface
              data-magnetic
              data-magnetic-strength="0.3"
            >
              <span /><span />
            </button>
          </nav>
        </div>
      </header>
      {typeof document !== 'undefined' && createPortal(
        <div ref={overlayRef} id="site-navigation" className={`overlay-menu${menuOpen ? ' is-open' : ''}`} role="dialog" aria-modal={menuOpen ? true : undefined} aria-label="Menu de navegação" aria-hidden={!menuOpen} inert={!menuOpen}>
          <button className="menu-button overlay-menu-close" type="button" onClick={() => setMenuOpen(false)} aria-label="Fechar menu"><span /><span /></button>
          <nav className="overlay-menu-links" aria-label="Links de navegação">
            {navigationLinks.map(link => <NavLink key={link.to} to={link.to} end={link.to === '/'} onClick={() => setMenuOpen(false)} className={({ isActive }) => `overlay-menu-link${isActive ? ' is-active' : ''}`}>{link.label}</NavLink>)}
          </nav>
        </div>, document.body,
      )}
    </>
  );
}
