// Mobile-first: the base experience is light (native scroll, static backdrop, no
// blur). Rich effects are an enhancement for large screens with a precise pointer,
// where the GPU can afford them. Keep in sync with the "Rich effects" block in
// src/index.css.
export const RICH_EFFECTS_QUERY = '(min-width: 64rem) and (hover: hover) and (pointer: fine)';

export function richEffectsQuery(): MediaQueryList {
  return window.matchMedia(RICH_EFFECTS_QUERY);
}
