export interface ProjectImage {
  src: string;
  alt: string;
  caption: string;
  /** Landscape artifact (IA, flows, wireframes) rather than a phone screen. */
  wide?: boolean;
}

export interface ProjectTheme {
  accent: string;
  surface: string;
  surfaceDark: string;
}

export interface ProjectLinks {
  live: string;
  github: string;
  caseStudy: string;
}

export interface ProjectMetric {
  value: string;
  label: string;
}

export interface Project {
  id: string;
  title: string;
  tagline: string;
  summary: string;
  year: string;
  role: string;
  platform: string;
  tags: string[];
  theme: ProjectTheme;
  /** Used by the Work section's filter tabs, e.g. "UI/UX", "Branding", "Packaging". */
  /** Work tabs this project appears under (a project can be in more than one). */
  categories?: string[];
  /** wide: a landscape composition rather than phone screens. */
  cover: { src: string; alt: string; wide?: boolean };
  images: ProjectImage[];
  links: ProjectLinks;
  problem: string;
  process: string[];
  solution: string;
  outcome: string;
  metrics: ProjectMetric[];
}

export interface ContactPayload {
  name: string;
  email: string;
  message: string;
  company?: string;
}

export type ContactField = 'name' | 'email' | 'message';
export type FieldErrors = Partial<Record<ContactField, string>>;

export interface NavItem {
  id: string;
  label: string;
}

export interface SkillGroup {
  title: string;
  description: string;
  items: string[];
}

export interface ProcessStep {
  title: string;
  description: string;
  example: string;
}

export interface Stat {
  value: number;
  suffix?: string;
  label: string;
}

export type SocialKind = 'email' | 'phone' | 'linkedin' | 'github' | 'behance';

export interface SocialLink {
  kind: SocialKind;
  label: string;
  href: string;
}

export interface Certification {
  title: string;
  issuer: string;
  date: string;
  /** Image (jpg/png/webp) or PDF in client/public/certificates/. */
  file: string;
  /** Optional smaller preview image for the card (the full `file` opens in the lightbox). */
  thumb?: string;
  /** Optional link to verify the credential online. */
  url?: string;
  /** A few skills it covers, shown as tags. */
  skills?: string[];
}

export type Theme = 'light' | 'dark';
