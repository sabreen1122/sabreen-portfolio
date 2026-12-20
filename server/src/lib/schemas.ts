import { z } from 'zod';

export const ContactSchema = z.object({
  name: z.string().trim().min(2, 'Enter at least 2 characters.').max(80, 'Keep your name under 80 characters.'),
  email: z.email('Enter a valid email address.').trim().max(120),
  message: z
    .string()
    .trim()
    .min(10, 'Write at least 10 characters so I know how to help.')
    .max(2000, 'Keep your message under 2,000 characters.'),
  // Honeypot: real visitors never see or fill this field.
  company: z.string().max(0).optional(),
});

export type ContactInput = z.infer<typeof ContactSchema>;

const ImageSchema = z.object({
  src: z.string(),
  alt: z.string(),
  caption: z.string(),
  wide: z.boolean().optional(),
});

export const ProjectSchema = z.object({
  id: z.string(),
  title: z.string(),
  tagline: z.string(),
  summary: z.string(),
  year: z.string(),
  role: z.string(),
  platform: z.string(),
  tags: z.array(z.string()),
  theme: z.object({ accent: z.string(), surface: z.string(), surfaceDark: z.string() }),
  /** Work tabs this project appears under (a project can be in more than one). */
  categories: z.array(z.string().min(1)).optional(),
  cover: z.object({ src: z.string(), alt: z.string(), wide: z.boolean().optional() }),
  images: z.array(ImageSchema),
  links: z.object({ live: z.string(), github: z.string(), caseStudy: z.string() }),
  problem: z.string(),
  process: z.array(z.string()),
  solution: z.string(),
  outcome: z.string(),
  metrics: z.array(z.object({ value: z.string(), label: z.string() })),
});

export type Project = z.infer<typeof ProjectSchema>;
