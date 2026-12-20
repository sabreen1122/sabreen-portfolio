import type { Certification, NavItem, ProcessStep, SkillGroup, SocialLink, Stat } from '../types';

/**
 * Personal content lives here. Edit freely — every section reads from this file.
 * Projects come from the API (server/data/projects.json).
 */
export const profile = {
  name: 'Sabreen Banu',
  firstName: 'Sabreen',
  email: 'sabreenasraf060@gmail.com',
  phone: '+91 86106 96720',
  phoneHref: 'tel:+918610696720',
  /** One-page résumé PDF in client/public/resume/. Replace the file to update it. */
  resume: '/resume/Sabreen-Banu-Resume.pdf',
  roles: ['AI-powered UI/UX designer', 'prototyper', 'vibe coder', 'interaction designer', 'brand designer', 'user researcher'],
  headline: 'I design digital experiences that make everyday life simpler.',
  intro:
    'I combine creativity, research, and problem-solving to transform ideas into meaningful designs that make technology easier and more enjoyable to use.',
  bio: [
    "I'm a UI/UX Designer passionate about understanding people, solving problems, and creating digital experiences that feel simple, intuitive, and meaningful.",
    "I believe great design goes beyond aesthetics. It's about understanding user needs, exploring ideas, and turning complex challenges into effortless experiences. From user research and wireframing to visual design and interactive prototyping, I enjoy every step of bringing ideas to life.",
    "I'm constantly exploring new ways to think, create, and design better experiences through curiosity, creativity, and continuous learning.",
  ],
  education: [
    { title: 'B.Tech, Computer Science & Business Systems', detail: 'In progress' },
  ],
} as const;

export const navItems: NavItem[] = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'process', label: 'Process' },
  { id: 'work', label: 'Work' },
  { id: 'certifications', label: 'Certificates' },
  { id: 'play', label: 'Play' },
  { id: 'contact', label: 'Contact' },
];

export const stats: Stat[] = [
  { value: 6, label: 'end-to-end case studies' },
  { value: 36, suffix: '+', label: 'high-fidelity screens' },
  { value: 9, label: 'stage design process' },
];

/** Leave href empty to hide a link until you add it. */
export const socials: SocialLink[] = [
  { kind: 'email', label: 'Email', href: 'mailto:sabreenasraf060@gmail.com' },
  { kind: 'phone', label: 'Phone', href: 'tel:+918610696720' },
  { kind: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/sabreenasraf060' },
  { kind: 'github', label: 'GitHub', href: '' },
  { kind: 'behance', label: 'Behance', href: '' },
];

export const skillGroups: SkillGroup[] = [
  {
    title: 'Design',
    description: 'From first interview to tested prototype.',
    items: [
      'User research',
      'Storytelling',
      'Journey mapping',
      'Personas & empathy maps',
      'Information architecture',
      'Wireframing',
      'High-fidelity UI',
      'Prototyping',
      'Usability testing',
      'Accessibility',
    ],
  },

  {
    title: 'Tools',
    description: 'What I reach for every day.',
    items: ['Figma', 'FigJam', 'Canva', 'Miro', 'Maze', 'Claude', 'ChatGPT', 'Gemini AI', 'HTML', 'CSS'],
  },
];

export const processSteps: ProcessStep[] = [
  {
    title: 'Research',
    description: 'Interviews, surveys and competitor reviews to understand the real problem before proposing anything.',
    example: 'Medely: patients, older adults and caregivers kept asking "Did I take my medicine or not?"',
  },
  {
    title: 'Storytelling',
    description: 'Turn the research into a story with a real person at its centre, so everyone feels the problem before seeing a solution.',
    example: 'Medely: the story of Meera, 58, who manages 2–3 daily medicines from memory.',
  },
  {
    title: 'Journey mapping',
    description: 'Map each step, feeling and workaround so the pain points become visible and specific.',
    example: 'Medely: a day of doses mapped step by step, down to the missed dose and the forgotten refill.',
  },
  {
    title: 'Information architecture',
    description: 'Organise content and navigation so people find things where they expect them.',
    example: 'Medely: everything grouped into Reminders, Health, Caregiver and Shop.',
  },
  {
    title: 'Wireframes',
    description: 'Low-fidelity layouts to test structure and flow quickly, without visual polish getting in the way.',
    example: 'Medely: low-fidelity screens to settle the home and dose flow before any colour.',
  },
  {
    title: 'High-fidelity design',
    description: 'Type, colour, components and real content — built as a consistent system.',
    example: 'Medely: 14 calm, consistent screens, from splash and onboarding to caregiver and shop.',
  },
  {
    title: 'Prototype',
    description: 'Clickable flows in Figma that feel close enough to real to test honestly.',
    example: 'Medely: the reminder flow with one-tap Taken, Skip and Snooze.',
  },
  {
    title: 'Testing',
    description: 'Watch real people use it, measure what happens, and iterate on what trips them up.',
    example: 'Medely: task completion rose from 58% to 75%, satisfaction from 32% to 80%.',
  },
  {
    title: 'AI-Assisted Product Development',
    description: 'Use AI tools like Claude and ChatGPT to speed up research synthesis, explore ideas and turn tested designs into working code, with a designer checking every output.',
    example: 'Medely: tested screens turned into a coded, interactive case study with AI-assisted development.',
  },
];

/**
 * Certifications — add your three certificates here.
 * 1. Put each file in client/public/certificates/ (an image like certificate-1.jpg, or a PDF).
 * 2. Change `file` to match the file name, and fill in the title, issuer and date.
 * 3. Add `url` if the certificate has an online verification link.
 * Until a file is added, its card shows a "coming soon" certificate instead.
 */
export const certifications: Certification[] = [
  {
    title: 'UX UI Master Course — UX UI Design with AI',
    issuer: 'Ovi Design Academy · Figma Authorised Educational Partner',
    date: 'July 2026',
    file: '/certificates/ovi-design-academy-ux-ui-master-course.webp',
    thumb: '/certificates/ovi-design-academy-ux-ui-master-course-thumb.webp',
    url: '',
    skills: ['User research', 'Information architecture', 'Interactive prototypes', 'Usability & accessibility'],
  },
  {
    title: 'Designing User Interfaces and Experiences (UI/UX)',
    issuer: 'IBM · Coursera',
    date: 'March 2026',
    file: '/certificates/ibm-designing-ui-ux.webp',
    thumb: '/certificates/ibm-designing-ui-ux-thumb.webp',
    url: '',
    skills: ['UI design', 'UX design'],
  },
  {
    title: 'UX for Web Developers',
    issuer: 'CodeChef',
    date: 'April 2026',
    file: '/certificates/codechef-ux-for-web-developers.webp',
    thumb: '/certificates/codechef-ux-for-web-developers-thumb.webp',
    url: '',
    skills: ['UX fundamentals', 'Web UX'],
  },
];
