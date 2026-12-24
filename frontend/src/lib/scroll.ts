import type Lenis from 'lenis';
import { prefersReducedMotion } from './effects';

// Smooth scrolling keeps its own idea of where the page is, so every jump goes
// through it while it is running.
let smoothScroller: Lenis | null = null;

export function setSmoothScroller(instance: Lenis | null) {
  smoothScroller = instance;
}

/** Moves the page to a position at once. */
export function jumpTo(top: number) {
  if (smoothScroller) smoothScroller.scrollTo(top, { immediate: true, force: true });
  else window.scrollTo({ top, behavior: 'instant' });
}

/** Glides to a position, or jumps there when motion is reduced. */
export function glideTo(top: number) {
  if (smoothScroller) smoothScroller.scrollTo(top);
  else window.scrollTo({ top, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
}

/** Where an element sits in the page, leaving the room its scroll margin asks for. */
export function topOf(element: Element): number {
  const margin = Number.parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
  return Math.max(0, element.getBoundingClientRect().top + window.scrollY - margin);
}

/** The element a "#section" at the end of an address points to. */
export function findAnchor(hash: string): HTMLElement | null {
  if (hash.length < 2) return null;
  try {
    return document.getElementById(decodeURIComponent(hash.slice(1)));
  } catch {
    return null;
  }
}
