// Mobile-first: the base experience is light (native scroll, static backdrop, no
// blur). Rich effects are an enhancement for large screens with a precise pointer,
// where the GPU can afford them. Keep in sync with the "Rich effects" block in
// src/index.css.
export const RICH_EFFECTS_QUERY = '(min-width: 64rem) and (hover: hover) and (pointer: fine)';
// With a real pointer things follow hover; elsewhere they start on touch.
export const HOVER_QUERY = '(hover: hover) and (pointer: fine)';
export const MOTION_QUERY = '(prefers-reduced-motion: no-preference)';
// The desktop breakpoint shared with the stylesheets.
export const DESKTOP_QUERY = '(min-width: 64rem)';

export function richEffectsQuery(): MediaQueryList {
  return window.matchMedia(RICH_EFFECTS_QUERY);
}

export const matchesQuery = (query: string) => window.matchMedia(query).matches;

export const prefersReducedMotion = () => !matchesQuery(MOTION_QUERY);

/** The visitor asked the browser to spend less data. */
export function savesData(): boolean {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return connection?.saveData === true;
}
