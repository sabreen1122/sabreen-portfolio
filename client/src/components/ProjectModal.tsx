import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ExternalLink, MonitorPlay, X } from 'lucide-react';
import { useCallback, useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import type { Project } from '../types';
import { Phone } from './Phone';
import { SocialIcon } from './SocialIcon';

interface ProjectModalProps {
  project: Project;
  onClose: () => void;
  /** Opens the full, interactive case study. */
  onViewFull?: () => void;
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

function Block({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`cs-${n}`} className="grid gap-3 border-t border-line pt-8 md:grid-cols-[11rem_1fr] md:gap-10">
      <h3 id={`cs-${n}`} className="flex items-baseline gap-3 font-display text-xl font-bold">
        <span className="text-sm font-semibold text-(--accent-p) dark:brightness-150">{n}</span>
        {title}
      </h3>
      <div className="max-w-[64ch] text-[1.0625rem] text-muted">{children}</div>
    </section>
  );
}

export default function ProjectModal({ project, onClose, onViewFull }: ProjectModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const railRef = useRef<HTMLUListElement>(null);
  const phoneScreens = project.images.filter((i) => !i.wide);
  const wideImages = project.images.filter((i) => i.wide);
  // Projects without phone screens (web, brand, packaging) show their landscape work in the rail.
  const wideRail = phoneScreens.length === 0;
  const screens = wideRail ? wideImages : phoneScreens;
  const artifacts = wideRail ? [] : wideImages;

  // Focus management, scroll lock, Escape and a simple focus trap.
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const { overflow, paddingRight } = document.body.style;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    document.body.style.paddingRight = `${scrollbar}px`;
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const nodes = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      previouslyFocused?.focus();
    };
  }, [onClose]);

  const scrollRail = useCallback((dir: 1 | -1) => {
    const rail = railRef.current;
    if (rail) rail.scrollBy({ left: dir * rail.clientWidth * 0.8, behavior: 'smooth' });
  }, []);

  const vars = {
    '--surface': project.theme.surface,
    '--surface-dark': project.theme.surfaceDark,
    '--accent-p': project.theme.accent,
  } as CSSProperties;

  return (
    <div className="fixed inset-0 z-[95]" style={vars}>
      <motion.div
        className="absolute inset-0 bg-ink/55 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35 }}
        onClick={onClose}
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-0 flex items-end justify-center sm:items-center sm:p-6">
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cs-title"
          initial={{ opacity: 0, y: 48, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 32, scale: 0.98, transition: { duration: 0.3 } }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-auto relative flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-[2rem] bg-bg shadow-lift sm:rounded-[2rem]"
        >
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 z-10 grid size-11 place-items-center rounded-full bg-raised/80 shadow-soft backdrop-blur transition-transform hover:scale-105"
            aria-label="Close case study"
          >
            <X className="size-5" aria-hidden />
          </button>

          <div className="overflow-y-auto overscroll-contain">
            {/* Header */}
            <header className="bg-(--surface) px-6 pt-12 pb-8 sm:px-10 sm:pt-14 dark:bg-(--surface-dark)">
              <p className="text-sm font-medium text-ink/70 dark:text-white/70">
                {project.role}, {project.platform}, {project.year}
              </p>
              <h2 id="cs-title" className="mt-2 text-h2 font-extrabold text-ink dark:text-white">
                {project.title}
              </h2>
              <p className="mt-2 max-w-2xl text-lg text-ink/80 dark:text-white/80">{project.tagline}</p>

              <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
                {project.metrics.map((m) => (
                  <div key={m.label}>
                    <dt className="sr-only">{m.label}</dt>
                    <dd className="font-display text-4xl font-extrabold tracking-tight text-ink dark:text-white">{m.value}</dd>
                    <dd className="text-sm text-ink/70 dark:text-white/70">{m.label}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-8 flex flex-wrap gap-2">
                {onViewFull && project.links.caseStudy ? (
                  <button type="button" onClick={onViewFull} className="btn min-h-11 bg-ink px-5 text-sm text-white">
                    <MonitorPlay className="size-4" aria-hidden /> View full case study
                  </button>
                ) : null}
                {project.links.live ? (
                  <a href={project.links.live} target="_blank" rel="noreferrer" className="btn min-h-11 border border-ink/20 px-5 text-sm text-ink dark:border-white/25 dark:text-white">
                    <ExternalLink className="size-4" aria-hidden /> Live demo
                  </a>
                ) : null}
                {project.links.github ? (
                  <a href={project.links.github} target="_blank" rel="noreferrer" className="btn min-h-11 border border-ink/20 px-5 text-sm text-ink dark:border-white/25 dark:text-white">
                    <SocialIcon kind="github" className="size-4" /> GitHub
                  </a>
                ) : null}
              </div>
            </header>

            {/* Screen gallery */}
            <div className="relative bg-(--surface)/50 py-8 dark:bg-(--surface-dark)/40">
              <ul
                ref={railRef}
                aria-label={`${project.title} screens`}
                className="scrollbar-none flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-2 sm:px-10"
                tabIndex={0}
              >
                {screens.map((img, i) => (
                  <motion.li
                    key={img.src}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + i * 0.05, duration: 0.5 }}
                    className={`shrink-0 snap-start ${wideRail ? 'w-[82%] sm:w-[56%] md:w-[44%] lg:w-[38%]' : 'w-[46%] sm:w-[30%] md:w-[22%] lg:w-[18%]'}`}
                  >
                    <figure>
                      {wideRail ? (
                        <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft transition-transform duration-500 hover:-translate-y-1.5">
                          <img src={img.src} alt={img.alt} loading="lazy" decoding="async" className="aspect-[4/3] w-full object-contain" />
                        </div>
                      ) : (
                        <Phone src={img.src} alt={img.alt} className="transition-transform duration-500 hover:-translate-y-1.5" />
                      )}
                      <figcaption className="mt-3 text-center text-sm font-medium text-muted">{img.caption}</figcaption>
                    </figure>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-4 hidden justify-end gap-2 px-10 sm:flex">
                <button type="button" onClick={() => scrollRail(-1)} className="grid size-10 place-items-center rounded-full border border-line bg-raised" aria-label="Previous screens">
                  <ChevronLeft className="size-5" aria-hidden />
                </button>
                <button type="button" onClick={() => scrollRail(1)} className="grid size-10 place-items-center rounded-full border border-line bg-raised" aria-label="Next screens">
                  <ChevronRight className="size-5" aria-hidden />
                </button>
              </div>
            </div>

            {/* Story */}
            <div className="space-y-10 px-6 py-10 sm:px-10 sm:py-14">
              <Block n={1} title="Problem">
                <p>{project.problem}</p>
              </Block>
              <Block n={2} title="Process">
                <ol className="space-y-3">
                  {project.process.map((step) => (
                    <li key={step} className="relative pl-5 before:absolute before:top-[0.7em] before:left-0 before:size-1.5 before:rounded-full before:bg-(--accent-p)">
                      {step}
                    </li>
                  ))}
                </ol>
              </Block>
              <Block n={3} title="Solution">
                <p>{project.solution}</p>
              </Block>
              <Block n={4} title="Outcome">
                <p>{project.outcome}</p>
              </Block>

              {artifacts.length > 0 ? (
                <section aria-labelledby="cs-artifacts" className="border-t border-line pt-8">
                  <h3 id="cs-artifacts" className="font-display text-xl font-bold">
                    Research and structure
                  </h3>
                  <div className="mt-6 grid gap-6 md:grid-cols-2">
                    {artifacts.map((img, i) => (
                      <figure key={img.src} className={artifacts.length % 2 === 1 && i === 0 ? 'md:col-span-2' : ''}>
                        <div className="overflow-hidden rounded-2xl border border-line bg-white">
                          <img src={img.src} alt={img.alt} loading="lazy" decoding="async" className="max-h-[32rem] w-full object-contain" />
                        </div>
                        <figcaption className="mt-2 text-sm text-muted">{img.caption}</figcaption>
                      </figure>
                    ))}
                  </div>
                </section>
              ) : null}

              <ul className="flex flex-wrap gap-2 border-t border-line pt-8" aria-label="Skills used">
                {project.tags.map((t) => (
                  <li key={t} className="rounded-full border border-line bg-raised px-3.5 py-1.5 text-sm">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
