import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import type { Location, NavigationType } from 'react-router-dom';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { CurtainHandle } from '../components/LayerCurtain';
import { findAnchor, glideTo, jumpTo, topOf } from '../lib/scroll';
import { normalizePath } from '../routes';

const STORAGE_KEY = 'scroll-positions';
const MAX_SAVED = 60;

// How far down each visited page was, so going back lands in the same place.
const positions = new Map<string, number>();
let positionsLoaded = false;

// The key alone is not enough: every address opened by hand gets the same one.
const entryId = (location: Location) => `${location.key}|${normalizePath(location.pathname)}`;

function loadPositions() {
  if (positionsLoaded) return;
  positionsLoaded = true;
  try {
    const stored: unknown = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? '[]');
    if (!Array.isArray(stored)) return;
    for (const entry of stored) {
      if (Array.isArray(entry) && typeof entry[0] === 'string' && typeof entry[1] === 'number' && Number.isFinite(entry[1])) {
        positions.set(entry[0], entry[1]);
      }
    }
  } catch {
    // Storage blocked or damaged: the positions simply start empty.
  }
}

function rememberPosition(location: Location) {
  loadPositions();
  const id = entryId(location);
  positions.delete(id);
  positions.set(id, window.scrollY);
  for (const oldest of positions.keys()) {
    if (positions.size <= MAX_SAVED) break;
    positions.delete(oldest);
  }
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...positions]));
  } catch {
    // Without storage the positions last until the page is reloaded.
  }
}

function savedPosition(location: Location): number | undefined {
  loadPositions();
  return positions.get(entryId(location));
}

/** True when this document was reloaded or reached with back and forward. */
function cameBack(): boolean {
  const [entry] = performance.getEntriesByType('navigation');
  return entry instanceof PerformanceNavigationTiming && (entry.type === 'reload' || entry.type === 'back_forward');
}

const samePage = (a: Location, b: Location) => normalizePath(a.pathname) === normalizePath(b.pathname);

export interface PageOnScreen {
  /** The address to render. */
  location: Location;
  /** True until the first navigation: this page arrived painted, with the document. */
  first: boolean;
}

/**
 * Keeps the page on screen until the curtain covers it, then swaps it for the
 * new one and uncovers. Returns the page to render. It also takes over what
 * the browser does between documents: back and forward return to where the page
 * was, a "#section" scrolls to it and everything else starts at the top.
 */
export default function usePageTransition(
  curtain: RefObject<CurtainHandle | null>,
  labelFor: (pathname: string) => string,
): PageOnScreen {
  const location = useLocation();
  const navigationType = useNavigationType();
  const [page, setPage] = useState<PageOnScreen>({ location, first: true });
  const shown = page.location;
  const arrivedBy = useRef<NavigationType>(navigationType);
  const previous = useRef<Location | null>(null);
  const covering = useRef(false);

  // Between pages the site puts each one where it belongs. Between documents the
  // browser does it, before the first paint, so a reload never shows the top first.
  useEffect(() => {
    const takeOver = () => {
      window.history.scrollRestoration = 'manual';
    };
    const handBack = () => {
      window.history.scrollRestoration = 'auto';
    };
    takeOver();
    window.addEventListener('pageshow', takeOver);
    window.addEventListener('pagehide', handBack);
    return () => {
      window.removeEventListener('pageshow', takeOver);
      window.removeEventListener('pagehide', handBack);
      handBack();
    };
  }, []);

  // Reloading or leaving: keep the position of the page on screen.
  useEffect(() => {
    const save = () => rememberPosition(shown);
    window.addEventListener('pagehide', save);
    return () => window.removeEventListener('pagehide', save);
  }, [shown]);

  useEffect(() => {
    if (location.key === shown.key) {
      // Back on the page still on screen before the swap happened: uncover it.
      if (covering.current) {
        covering.current = false;
        curtain.current?.reveal();
      }
      return undefined;
    }
    arrivedBy.current = navigationType;
    rememberPosition(shown);
    // Only the "#section" changed: nothing to cover.
    if (samePage(location, shown)) {
      setPage(current => ({ ...current, location }));
      return undefined;
    }
    let cancelled = false;
    covering.current = true;
    const covered = curtain.current?.cover(labelFor(location.pathname)) ?? Promise.resolve();
    void covered.then(() => {
      if (cancelled) return;
      covering.current = false;
      setPage({ location, first: false });
    });
    return () => {
      cancelled = true;
    };
  }, [location, shown, navigationType, curtain, labelFor]);

  useEffect(() => {
    const from = previous.current;
    previous.current = shown;
    // Effects run twice in development: the second pass has nothing left to do.
    if (from === shown) return;
    const anchor = findAnchor(shown.hash);

    if (!from) {
      const saved = cameBack() ? savedPosition(shown) : undefined;
      if (saved !== undefined) jumpTo(saved);
      else if (anchor) jumpTo(topOf(anchor));
      return;
    }

    const saved = arrivedBy.current === 'POP' ? savedPosition(shown) : undefined;
    if (samePage(from, shown)) {
      if (saved !== undefined) jumpTo(saved);
      else if (anchor) glideTo(topOf(anchor));
      return;
    }

    jumpTo(saved ?? (anchor ? topOf(anchor) : 0));
    // Screen readers and the next Tab start from the new page.
    document.getElementById('main-content')?.focus({ preventScroll: true });
    window.requestAnimationFrame(() => ScrollTrigger.refresh());
    curtain.current?.reveal();
  }, [shown, curtain]);

  return page;
}
