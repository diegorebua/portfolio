export type Locale = 'pt' | 'en';

/** A text that changes with the language of the page. */
export type Localized<T> = Record<Locale, T>;

export interface ProjectPreview {
  /** Still frame shown while the video is not playing. */
  poster: string;
  webm: string;
  mp4: string;
  /** 640px wide copies, for phones and for the small thumbnails of the home. */
  webmSmall: string;
  mp4Small: string;
}

export type ProjectCategory = 'frontend' | 'backend' | 'fullstack';

/** A project as it is stored, with every translated text keyed by language. */
export interface ProjectEntry {
  id: string;
  /** Last part of the project page address, the same in both languages. */
  slug: string;
  name: string;
  tagline: Localized<string>;
  summary: Localized<string>;
  /** Shown on the cards. */
  tech: string[];
  link: string;
  image: string;
  images?: string[];
  /** Scroll recording: plays on hover or touch on the home and on its own elsewhere. */
  preview?: ProjectPreview;
  category: ProjectCategory;
  year: string;
  role: Localized<string>;
  client: Localized<string>;
  intro: Localized<string>;
  challenge: Localized<string>;
  solution: Localized<string>;
  highlights: Localized<string[]>;
  /** Shown on the project page: checked against each repository. */
  stack: string[];
}

type TranslatedKey = 'tagline' | 'summary' | 'role' | 'client' | 'intro' | 'challenge' | 'solution' | 'highlights';

/** A project in one language. */
export interface Project extends Omit<ProjectEntry, TranslatedKey> {
  /** Name and tagline, as shown on the cards. */
  title: string;
  tagline: string;
  summary: string;
  role: string;
  client: string;
  intro: string;
  challenge: string;
  solution: string;
  highlights: string[];
}

export interface CapabilityGroup {
  id: string;
  eyebrow: string;
  titlePrefix: string;
  titleEmphasis: string;
  summary: string;
  pillars: string[];
  tools: string[];
}

export interface Experience {
  company: string;
  role: string;
  period: string;
  description: string[];
}

/** A heading that ends in the serif emphasis: whole lines first, then the last one. */
export interface Heading {
  lines?: string[];
  prefix?: string;
  emphasis: string;
}
