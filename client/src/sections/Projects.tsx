import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { BookOpen, ExternalLink, MonitorPlay, RotateCw } from 'lucide-react';
import { lazy, Suspense, useState, type CSSProperties, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { Marquee } from '../components/Marquee';
import { DoodleLayer, ScribbleUnderline } from '../components/Doodles';
import { SectionHeading } from '../components/SectionHeading';
import { SocialIcon } from '../components/SocialIcon';
import { useProjectRoute } from '../hooks/useProjectRoute';
import { useProjects } from '../hooks/useProjects';
import { useSpotlight } from '../hooks/useSpotlight';
import type { Project } from '../types';

// The detail views are only downloaded when someone opens a project.
const ProjectModal = lazy(() => import('../components/ProjectModal'));
const ProjectViewer = lazy(() => import('../components/ProjectViewer'));

type ThemeVars = CSSProperties & Record<'--surface' | '--surface-dark' | '--accent-p', string>;

function themeVars(p: Project): ThemeVars {
  return { '--surface': p.theme.surface, '--surface-dark': p.theme.surfaceDark, '--accent-p': p.theme.accent };
}

/** Fixed star field for the Work stage (deterministic, so it's the same every render). */
const STARS = Array.from({ length: 34 }, (_, i) => ({
  id: i,
  x: (i * 37.7) % 100,
  y: (i * 61.3) % 100,
  s: i % 5 === 0 ? 3 : 2,
  d: (i % 7) * 0.6,
}));

const STAR_COLORS = ['#8b7bff', '#e0579f', '#f0a23b', '#10b981'];

const ORBS = [
  { id: 'a', className: 'top-[18%] left-[3%] size-10 hidden lg:block', bg: 'radial-gradient(circle at 30% 30%, #fff, #a99cff 45%, #4b3bc9)', glow: 'rgb(169 156 255 / 0.6)', dur: 7, delay: 0 },
  { id: 'b', className: 'top-[52%] right-[3%] size-7 hidden lg:block', bg: 'radial-gradient(circle at 30% 30%, #fff, #ff9ec7 45%, #c0359a)', glow: 'rgb(255 122 184 / 0.6)', dur: 8, delay: 1 },
  { id: 'c', className: 'bottom-[12%] left-[44%] size-5', bg: 'radial-gradient(circle at 30% 30%, #fff, #ffd166 45%, #f0a23b)', glow: 'rgb(255 209 102 / 0.6)', dur: 6, delay: 2 },
];

interface CardProps {
  project: Project;
  index: number;
  onView: () => void;
  onQuickLook: () => void;
}

function ProjectCard({ project, index, onView, onQuickLook }: CardProps) {
  const hasDeck = Boolean(project.links.caseStudy);
  const openPrimary = hasDeck ? onView : onQuickLook;
  const spotlight = useSpotlight<HTMLElement>();
  const landscape = project.cover.wide === true;
  const reduce = useReducedMotion();

  // 3D tilt toward the pointer, with the cover image drifting the other way for depth.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spring = { stiffness: 160, damping: 18 };
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-7, 7]), spring);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [6, -6]), spring);
  const imgX = useSpring(useTransform(px, [-0.5, 0.5], [12, -12]), spring);
  const imgY = useSpring(useTransform(py, [-0.5, 0.5], [10, -10]), spring);

  const onMove = (e: PointerEvent<HTMLElement>) => {
    spotlight(e);
    if (reduce || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <motion.article
      whileHover={{ y: -8 }}
      transition={{ type: 'spring', stiffness: 300, damping: 26 }}
      style={{ ...themeVars(project), ['--glow' as string]: project.theme.accent, rotateX, rotateY, transformPerspective: 1100 }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="spotlight group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-line bg-raised shadow-soft transition-shadow duration-500 hover:shadow-[0_30px_60px_-24px_var(--accent-p)]"
    >
      <button
        type="button"
        onClick={openPrimary}
        className="relative block aspect-[4/3.4] overflow-hidden bg-(--surface) dark:bg-(--surface-dark)"
        // A mouse shortcut: keyboard and screen-reader users get the "View project" button below.
        tabIndex={-1}
        aria-hidden
      >
        {hasDeck ? (
          <span
            aria-hidden
            className="absolute top-4 left-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-ink shadow-soft backdrop-blur"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-(--accent-p) opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-(--accent-p)" />
            </span>
            Interactive
          </span>
        ) : null}
        <span
          aria-hidden
          className="absolute inset-x-0 bottom-5 z-10 mx-auto flex w-max translate-y-3 items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white opacity-0 shadow-lift transition-all duration-500 ease-(--ease-out-soft) group-hover:translate-y-0 group-hover:opacity-100"
        >
          <MonitorPlay className="size-4" />
          {hasDeck ? 'View project' : 'Read case study'}
        </span>
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-(--accent-p)/25 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />
        {/* Dot grid + accent glow behind the screens */}
        <div aria-hidden className="absolute inset-0 opacity-50 [background-image:radial-gradient(color-mix(in_oklab,var(--accent-p)_35%,transparent)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]" />
        <div aria-hidden className="absolute top-1/2 left-1/2 size-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-(--accent-p) opacity-25 blur-3xl transition-all duration-700 group-hover:scale-125 group-hover:opacity-45" />
        {/* Big outlined index */}
        <span aria-hidden style={{ ['--outline' as string]: 'var(--accent-p)' }} className="text-outline absolute top-2 right-4 z-[1] font-display text-[5.5rem] leading-none font-extrabold opacity-40 transition-all duration-700 group-hover:translate-y-1 group-hover:opacity-80">
          {String(index + 1).padStart(2, '0')}
        </span>
        {/* Light sweep */}
        <span aria-hidden className="card-shine absolute inset-0 z-[5]" />
        <motion.img
          style={{ x: imgX, y: imgY }}
          src={project.cover.src}
          alt={project.cover.alt}
          loading="lazy"
          decoding="async"
          width={800}
          height={680}
          className={`absolute inset-0 size-full transition-transform duration-700 ease-(--ease-out-soft) group-hover:scale-[1.05] ${
            landscape
              ? 'object-contain p-5 drop-shadow-[0_24px_30px_rgb(16_22_46/0.22)]'
              : 'translate-y-[8%] object-contain object-top px-[24%] pt-8 drop-shadow-[0_24px_30px_rgb(16_22_46/0.28)] group-hover:translate-y-[5%]'
          }`}
        />
      </button>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="text-h3 font-bold">{project.title}</h3>
          <span className="text-sm text-muted">{project.year}</span>
        </div>
        <p className="mt-1 font-medium text-(--accent-p) dark:brightness-150">{project.tagline}</p>
        <p className="mt-3 text-[0.975rem] text-muted">{project.summary}</p>

        <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Skills used">
          {project.tags.slice(0, 4).map((t) => (
            <li key={t} className="rounded-full bg-bg px-3 py-1 text-[0.8rem] font-medium text-muted">
              {t}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
          {hasDeck ? (
            <button type="button" onClick={onView} className="btn min-h-11 bg-fg px-5 text-sm text-bg">
              <MonitorPlay className="size-4" aria-hidden />
              View project
              <span className="sr-only">: {project.title}</span>
            </button>
          ) : null}
          <button
            type="button"
            onClick={onQuickLook}
            className={`btn min-h-11 px-4 text-sm ${hasDeck ? 'border border-line' : 'bg-fg text-bg'}`}
          >
            <BookOpen className="size-4" aria-hidden />
            {hasDeck ? 'Quick look' : 'Case study'}
            <span className="sr-only">: {project.title}</span>
          </button>
          {project.links.live ? (
            <a href={project.links.live} target="_blank" rel="noreferrer" className="btn min-h-11 border border-line px-4 text-sm">
              <ExternalLink className="size-4" aria-hidden />
              Live demo
              <span className="sr-only"> of {project.title} (opens in a new tab)</span>
            </a>
          ) : null}
          {project.links.github ? (
            <a href={project.links.github} target="_blank" rel="noreferrer" className="btn min-h-11 border border-line px-4 text-sm">
              <SocialIcon kind="github" className="size-4" />
              GitHub
              <span className="sr-only"> repository for {project.title} (opens in a new tab)</span>
            </a>
          ) : null}
        </div>
      </div>
    </motion.article>
  );
}

function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-line bg-raised" aria-hidden>
      <div className="aspect-[4/3.4] animate-pulse bg-line/60" />
      <div className="space-y-3 p-7">
        <div className="h-7 w-1/2 animate-pulse rounded-lg bg-line/70" />
        <div className="h-4 w-3/4 animate-pulse rounded bg-line/60" />
        <div className="h-4 w-full animate-pulse rounded bg-line/50" />
        <div className="h-4 w-5/6 animate-pulse rounded bg-line/50" />
      </div>
    </div>
  );
}

export function Projects() {
  const state = useProjects();
  const route = useProjectRoute();
  const reduceMotion = useReducedMotion();
  const [quickId, setQuickId] = useState<string | null>(null);
  const projects = state.status === 'ready' ? state.projects : [];
  const quickProject = projects.find((p) => p.id === quickId) ?? null;
  const [filter, setFilter] = useState('All');
  // Tabs come from the projects' categories, in the order they first appear (UI/UX, Web design, Graphics).
  const categories = ['All', ...Array.from(new Set(projects.flatMap((p) => p.categories ?? [])))];
  const inTab = (p: Project, tab: string) => tab === 'All' || (p.categories ?? []).includes(tab);
  const shown = projects.filter((p) => inTab(p, filter));
  const viewProject = projects.find((p) => p.id === route.id && p.links.caseStudy) ?? null;

  return (
    <section id="work" aria-labelledby="work-title" className="relative px-2 py-8 sm:px-4 md:py-14">
      {/* The Work "stage": a soft pastel spotlight panel so the projects stand out from the page. */}
      <div className="work-stage contact-glow relative overflow-hidden rounded-[2.5rem] py-20 text-fg md:rounded-[3.5rem] md:py-28">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="stage-beam left-[8%]" />
          <div className="stage-beam stage-beam--pink right-[8%]" style={{ animationDelay: '-4s' }} />
          <div className="stage-floor" />
          <div className="aurora ambient top-24 left-[6%] size-[28rem] bg-[#c9c0ff]" />
          <div className="aurora ambient right-[4%] bottom-10 size-[26rem] bg-[#ffc9de]" style={{ animationDelay: '-9s' }} />
          {STARS.map((st) => (
            <span
              key={st.id}
              className="twinkle absolute rounded-full"
              style={{ left: `${st.x}%`, top: `${st.y}%`, width: st.s + 1, height: st.s + 1, animationDelay: `${st.d}s`, background: STAR_COLORS[st.id % STAR_COLORS.length] }}
            />
          ))}
          {!reduceMotion
            ? ORBS.map((o) => (
                <motion.span
                  key={o.id}
                  className={`absolute rounded-full ${o.className}`}
                  style={{ background: o.bg, boxShadow: `0 0 40px 6px ${o.glow}` }}
                  animate={{ y: [0, -22, 0], x: [0, 10, 0] }}
                  transition={{ duration: o.dur, repeat: Infinity, ease: 'easeInOut', delay: o.delay }}
                />
              ))
            : null}
        </div>
        <DoodleLayer
          className="!opacity-90"
          items={[
            { kind: 'circle', className: 'top-[3%] right-[3%] w-24 hidden md:block', color: '#ff7ab8' },
            { kind: 'sparkle', className: 'top-[6%] left-[5%] w-9', color: '#f0a23b' },
            { kind: 'star', className: 'top-[40%] left-[1.5%] w-8 hidden xl:block', color: '#f0a23b', delay: 1 },
            { kind: 'loop', className: 'top-[30%] right-[1%] w-28 hidden xl:block', color: '#8b7bff', delay: 1.5 },
            { kind: 'heart', className: 'top-[62%] left-[2%] w-9 hidden xl:block', color: '#ff7ab8', delay: 0.6 },
            { kind: 'cursor', className: 'top-[70%] right-[2%] w-8 hidden xl:block', color: '#10b981', delay: 2 },
            { kind: 'smile', className: 'bottom-10 right-[5%] w-10 hidden lg:block', color: '#10b981', delay: 2 },
            { kind: 'zigzag', className: 'bottom-12 left-[6%] w-24 hidden md:block', color: '#8b7bff', delay: 1.2 },
          ]}
        />
        <Marquee
          items={['Selected work', 'Case studies', 'Research to prototype']}
          speed={60}
          style={{ ['--outline' as string]: 'color-mix(in oklab, var(--accent) 18%, transparent)' }}
          className="text-outline pointer-events-none absolute inset-x-0 top-6 font-display text-[clamp(4rem,10vw,9rem)] leading-none font-extrabold select-none [&_svg]:text-accent/40"
        />
      <div className="relative container-page">
        <SectionHeading id="work-title" title={
            <>
              Selected{' '}
              <span className="relative inline-block">
                work
                <ScribbleUnderline />
              </span>
            </>
          } align="split" eyebrow="04 · Work">
          Apps, a web platform, a brand identity and packaging — each taken from research to finished design. Open any project to explore the full interactive case study.
        </SectionHeading>

        {state.status === 'loading' ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            <span className="sr-only" role="status">
              Loading projects
            </span>
            {[0, 1, 2].map((i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : null}

        {state.status === 'error' ? (
          <div role="alert" className="flex flex-col items-start gap-4 rounded-[1.75rem] border border-line bg-raised p-8">
            <p className="font-display text-h3 font-bold">Projects didn&apos;t load.</p>
            <p className="text-muted">{state.message} If you&apos;re running locally, start the API with <code className="rounded bg-bg px-1.5 py-0.5 text-fg">npm run dev</code> from the project root.</p>
            <button type="button" onClick={state.retry} className="btn bg-fg text-bg">
              <RotateCw className="size-4" aria-hidden />
              Try again
            </button>
          </div>
        ) : null}

        {state.status === 'ready' && categories.length > 2 ? (
          <div className="-mt-4 mb-10 flex flex-wrap items-center gap-x-6 gap-y-4">
          <div role="tablist" aria-label="Filter projects" className="flex flex-wrap gap-2">
            {categories.map((c) => {
              const active = c === filter;
              const count = projects.filter((p) => inTab(p, c)).length;
              return (
                <button
                  key={c}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(c)}
                  className={`relative inline-flex h-11 items-center gap-2 rounded-full border px-5 text-sm font-semibold transition-colors duration-300 ${
                    active ? 'border-transparent text-bg' : 'border-line bg-raised/70 text-muted backdrop-blur hover:border-accent/50 hover:text-fg'
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="work-filter"
                      className="absolute inset-0 rounded-full bg-fg shadow-[0_10px_30px_-10px] shadow-accent"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  ) : null}
                  <span className="relative">{c}</span>
                  <span className={`relative rounded-full px-1.5 text-xs ${active ? 'bg-bg/20' : 'bg-line/70'}`}>{count}</span>
                </button>
              );
            })}
          </div>
            <p aria-hidden className="relative hidden -rotate-3 items-center gap-2 font-hand text-[1.7rem] leading-none text-[#d9468f] md:inline-flex dark:text-warm">
              <svg viewBox="0 0 70 40" className="h-8 w-14 -scale-x-100" fill="none">
                <path d="M4 30 C 20 36, 44 30, 52 12 M44 10 L53 10 L55 20" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              pick one &amp; dive in ✨
            </p>
          </div>
        ) : null}

        {state.status === 'ready' ? (
          <motion.ul layout className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {shown.map((p, i) => (
                <motion.li
                  key={p.id}
                  layout
                  initial={{ opacity: 0, y: 40, scale: 0.96 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.25 } }}
                  viewport={{ once: false, margin: '0px 0px -10% 0px' }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: (i % 3) * 0.08 }}
                >
                  <ProjectCard project={p} index={projects.indexOf(p)} onView={() => route.open(p.id)} onQuickLook={() => setQuickId(p.id)} />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        ) : null}
      </div>

      </div>

      {/* Rendered at the top of the page so the full-screen views sit above the navbar. */}
      {createPortal(
        <>
          <AnimatePresence>
            {viewProject ? (
              <Suspense fallback={null}>
                <ProjectViewer
                  key="viewer"
                  project={viewProject}
                  projects={projects.filter((p) => p.links.caseStudy)}
                  onNavigate={route.open}
                  onClose={route.close}
                  onQuickLook={setQuickId}
                  suspended={quickProject !== null}
                />
              </Suspense>
            ) : null}
          </AnimatePresence>

          <AnimatePresence>
            {quickProject ? (
              <Suspense fallback={null}>
                <ProjectModal
                  key={quickProject.id}
                  project={quickProject}
                  onClose={() => setQuickId(null)}
                  onViewFull={() => {
                    setQuickId(null);
                    route.open(quickProject.id);
                  }}
                />
              </Suspense>
            ) : null}
          </AnimatePresence>
        </>,
        document.body,
      )}
    </section>
  );
}
