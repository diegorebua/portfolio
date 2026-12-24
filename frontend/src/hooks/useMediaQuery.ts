import { useCallback, useSyncExternalStore } from 'react';

/** Follows a media query. It is false while the page is prerendered and hydrated. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback((notify: () => void) => {
    const list = window.matchMedia(query);
    list.addEventListener('change', notify);
    return () => list.removeEventListener('change', notify);
  }, [query]);
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

const subscribeToNothing = () => () => undefined;

/** False in the prerendered HTML and during hydration, true afterwards. */
export function useIsClient(): boolean {
  return useSyncExternalStore(subscribeToNothing, () => true, () => false);
}
