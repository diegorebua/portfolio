
export interface ProjectPreview {
  /** Still frame shown while the video is not playing. */
  poster: string;
  webm: string;
  mp4: string;
}

export interface Project {
  id: string;
  title: string;
  summary: string;
  description: string;
  tech: string[];
  link?: string;
  image: string;
  images?: string[];
  /** Scroll recording played on hover or touch in the project cards. */
  preview?: ProjectPreview;
  category: 'frontend' | 'backend' | 'fullstack';
}

export interface Skill {
  name: string;
  icon: string;
  category: 'language' | 'framework' | 'tool';
  roleTag?: string;
}

export interface CapabilityPillar {
  title: string;
  detail: string;
}

export interface CapabilityGroup {
  id: string;
  eyebrow: string;
  titlePrefix: string;
  titleEmphasis: string;
  summary: string;
  pillars: CapabilityPillar[];
  tools: string[];
}

export interface Experience {
  company: string;
  role: string;
  period: string;
  description: string[];
}
