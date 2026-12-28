import type { PageKey } from '../routes';
import type { CapabilityGroup, Experience, Heading, ProjectCategory } from '../types';

export interface PageMetaText {
  title: string;
  description: string;
}

export interface FooterPrompt {
  eyebrow: string;
  lineOne: string;
  lineTwoPrefix?: string;
  emphasis: string;
}

/** Pages whose footer leads to another one. Contact is the last page of the visit. */
export type PromptKey = Exclude<PageKey, 'contact'> | 'notFound';

/** Ways to get in touch listed on the contact page. */
export type ChannelId = 'email' | 'linkedin' | 'github' | 'instagram';

export interface ChannelText {
  handle: string;
  note: string;
}

/** Every text of the interface, in one language. */
export interface Dictionary {
  /** Value of <html lang>. */
  htmlLang: string;
  /** Value of og:locale. */
  ogLocale: string;
  meta: Record<PageKey | 'notFound', PageMetaText>;
  projectTitle: (name: string, tagline: string) => string;
  jobTitle: string;
  nav: {
    links: Record<PageKey, string>;
    /** Read after the "DR" mark by screen readers. */
    brand: string;
    sections: string;
    main: string;
    open: string;
    close: string;
    menu: string;
    menuLinks: string;
    skip: string;
    /** The link that leads to the other language, written in that language. */
    switchCode: string;
    switchLabel: string;
  };
  hero: { tagline: string; status: string; scroll: string };
  featured: { index: string; title: Heading; all: string };
  capabilities: CapabilityGroup[];
  projects: {
    eyebrow: string;
    title: string;
    lead: string;
    index: string;
    categories: Record<ProjectCategory, string>;
    open: (title: string) => string;
    imageAlt: (title: string) => string;
    pause: (name: string) => string;
    play: (name: string) => string;
    cursor: string;
  };
  project: {
    back: string;
    eyebrow: (position: string, total: string) => string;
    facts: { role: string; client: string; year: string; site: string };
    visit: string;
    videoAlt: (name: string) => string;
    challenge: string;
    solution: string;
    highlights: string;
    stack: string;
    gallery: string;
    galleryAlt: (name: string, index: number) => string;
    next: (position: string, total: string) => string;
  };
  about: {
    eyebrow: string;
    title: string;
    lead: string;
    heading: Heading;
    bio: string;
    principles: string[];
    portraitAlt: string;
    sectionsLabel: string;
    capabilities: { eyebrow: string; title: string; lead: string };
    experience: { eyebrow: string; title: string; lead: string; item: string; items: Experience[] };
  };
  contact: {
    eyebrow: string;
    title: string;
    lead: string;
    availability: string;
    socials: string;
    channels: Record<ChannelId, ChannelText>;
  };
  footer: {
    prompts: Record<PromptKey, FooterPrompt>;
    /** End of the contact page. */
    closing: { thanks: string; place: string; projects: string };
    credit: string;
  };
  notFound: { eyebrow: string; title: string; lead: string; home: string; projects: string };
}
