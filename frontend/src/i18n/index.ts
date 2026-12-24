import { useLocation } from 'react-router-dom';
import { localeOf } from '../routes';
import type { Locale } from '../types';
import type { Dictionary } from './dictionary';
import { en } from './en';
import { pt } from './pt';

export const DICTIONARIES: Record<Locale, Dictionary> = { pt, en };

/** The language of the page on screen: English lives under /en. */
export function useLocale(): Locale {
  return localeOf(useLocation().pathname);
}

export function useDictionary(): Dictionary {
  return DICTIONARIES[useLocale()];
}
