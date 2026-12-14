import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Info,
  Monitor,
  RotateCw,
  Smartphone,
  Tablet,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { serverUrl } from '../lib/api';
import type { Project } from '../types';

type Device = 'desktop' | 'tablet' | 'mobile';
type LoadState = 'checking' | 'loading' | 'ready' | 'error';

interface ProjectViewerProps {
  project: Project;
  projects: Project[];
  onNavigate: (id: string) => void;
  onClose: () => void;
  onQuickLook: (id: string) => void;
  /** True while another dialog (the summary) sits on top, so keys go to it instead. */
  suspended?: boolean;
}

const DEVICES: { id: Device; label: string; Icon: typeof Monitor; width: number | null; height: number | null }[] = [
  { id: 'desktop', label: 'Desktop', Icon: Monitor, width: null, height: null },
  { id: 'tablet', label: 'Tablet', Icon: Tablet, width: 834, height: 1112 },
  { id: 'mobile', label: 'Mobile', Icon: Smartphone, width: 390, height: 844 },
];

const FOCUSABLE = 'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';
const DEVICE_KEY = 'viewer-device';

function initialDevice(): Device {
  try {
    const saved = localStorage.getItem(DEVICE_KEY);
    if (saved === 'desktop' || saved === 'tablet' || saved === 'mobile') return saved;
  } catch {
    /* storage unavailable */
  }
  return 'desktop';
}

/** Full-screen, in-site view of a project's original, fully interactive case-study deck. */
export default function ProjectViewer({ project, projects, onNavigate, onClose, onQuickLook, suspended = false }: ProjectViewerProps) {
  const suspendedRef = useRef(suspended);
  useEffect(() => {
    suspendedRef.current = suspended;
  }, [suspended]);
  const rootRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const [device, setDevice] = useState<Device>(initialDevice);
  const [reloadKey, setReloadKey] = useState(0);
  const src = serverUrl(project.links.caseStudy);

  // Load state belongs to one URL + reload; a new project or reload starts fresh at 'checking'.
  const loadKey = `${src}#${reloadKey}`;
  const [entry, setEntry] = useState<{ key: string; state: LoadState; slow: boolean }>({ key: loadKey, state: 'checking', slow: false });
  const load: LoadState = entry.key === loadKey ? entry.state : 'checking';
  const slow = entry.key === loadKey && entry.slow;
  const setLoad = useCallback((state: LoadState) => setEntry({ key: loadKey, state, slow: false }), [loadKey]);
  const index = projects.findIndex((p) => p.id === project.id);
  const prev = projects.length > 1 ? projects[(index - 1 + projects.length) % projects.length] : null;
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : null;
  const spec = DEVICES.find((d) => d.id === device) ?? DEVICES[0]!;

  // Check the deck is reachable before framing it, so a stopped server shows a real message
  // instead of an error page inside the frame.
  useEffect(() => {
    const ctrl = new AbortController();
    fetch(src, { method: 'HEAD', signal: ctrl.signal })
      .then((res) => setLoad(res.ok ? 'loading' : 'error'))
      .catch(() => {
        if (!ctrl.signal.aborted) setLoad('error');
      });
    return () => ctrl.abort();
  }, [src, setLoad]);

  useEffect(() => {
    if (load !== 'loading') return;
    const t = window.setTimeout(() => setEntry((e) => (e.key === loadKey ? { ...e, slow: true } : e)), 8000);
    return () => window.clearTimeout(t);
  }, [load, loadKey]);

  const chooseDevice = useCallback((d: Device) => {
    setDevice(d);
    try {
      localStorage.setItem(DEVICE_KEY, d);
    } catch {
      /* storage unavailable */
    }
  }, []);

  // Scroll lock, initial focus, Escape, arrow keys and a focus trap.
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const { overflow, paddingRight } = document.body.style;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    document.body.style.paddingRight = `${scrollbar}px`;
    backRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (suspendedRef.current) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      const typing = e.target instanceof HTMLElement && e.target.closest('input, textarea, [contenteditable]');
      if (!typing && e.altKey && e.key === 'ArrowRight' && next) onNavigate(next.id);
      if (!typing && e.altKey && e.key === 'ArrowLeft' && prev) onNavigate(prev.id);
      if (e.key !== 'Tab' || !rootRef.current) return;
      const nodes = Array.from(rootRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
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
      previouslyFocused?.focus?.();
    };
  }, [onClose, onNavigate, next, prev]);

  const vars = {
    '--surface': project.theme.surface,
    '--surface-dark': project.theme.surfaceDark,
    '--accent-p': project.theme.accent,
  } as CSSProperties;

  const framed = spec.width !== null;
  const displayUrl = `${window.location.host}${project.links.caseStudy}`;

  return (
    <motion.div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="viewer-title"
      style={vars}
      className="fixed inset-0 z-[90] flex flex-col bg-bg"
      initial={{ opacity: 0, scale: 0.985 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.985, transition: { duration: 0.25 } }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Toolbar */}
      <header className="relative z-10 flex h-16 shrink-0 items-center gap-2 border-b border-line bg-raised/85 px-3 backdrop-blur-xl sm:gap-3 sm:px-5">
        <button
          ref={backRef}
          type="button"
          onClick={onClose}
          className="btn h-10 min-h-10 shrink-0 border border-line px-3 text-sm sm:px-4"
        >
          <ArrowLeft className="size-4" aria-hidden />
          <span className="hidden sm:inline">Back to work</span>
          <span className="sr-only sm:hidden">Back to work</span>
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-3 sm:pl-2">
          <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-(--accent-p) shadow-[0_0_0_4px] shadow-(--accent-p)/20" />
          <div className="min-w-0">
            <h2 id="viewer-title" className="truncate font-display text-base leading-tight font-bold sm:text-lg">
              {project.title}
              <span className="sr-only"> case study</span>
            </h2>
            <p className="hidden truncate text-xs text-muted sm:block">{project.tagline}</p>
          </div>
        </div>

        {/* Device preview — a designer's favourite toggle */}
        <div role="radiogroup" aria-label="Preview size" className="hidden items-center gap-1 rounded-full border border-line bg-bg p-1 md:flex">
          {DEVICES.map(({ id, label, Icon }) => {
            const active = device === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => chooseDevice(id)}
                className={`relative grid h-8 w-10 place-items-center rounded-full text-sm transition-colors ${
                  active ? 'text-bg' : 'text-muted hover:text-fg'
                }`}
                title={label}
              >
                {active ? (
                  <motion.span layoutId="device-pill" className="absolute inset-0 rounded-full bg-fg" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
                ) : null}
                <Icon className="relative size-4" aria-hidden />
                <span className="sr-only">{label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onQuickLook(project.id)}
            className="hidden h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-muted transition-colors hover:bg-bg hover:text-fg lg:inline-flex"
          >
            <Info className="size-4" aria-hidden />
            Summary
          </button>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="hidden size-10 place-items-center rounded-full text-muted transition-colors hover:bg-bg hover:text-fg sm:grid"
            aria-label="Reload case study"
            title="Reload"
          >
            <RotateCw className="size-4" aria-hidden />
          </button>
          <a
            href={src}
            target="_blank"
            rel="noreferrer"
            className="grid size-10 place-items-center rounded-full text-muted transition-colors hover:bg-bg hover:text-fg"
            title="Open in a new tab"
          >
            <ExternalLink className="size-4" aria-hidden />
            <span className="sr-only">Open {project.title} in a new tab</span>
          </a>
          {prev && next ? (
            <div className="ml-1 flex items-center gap-1 border-l border-line pl-2">
              <button
                type="button"
                onClick={() => onNavigate(prev.id)}
                className="grid size-10 place-items-center rounded-full border border-line bg-bg transition-transform hover:-translate-x-0.5"
                aria-label={`Previous project: ${prev.title}`}
                title={`${prev.title} (Alt + ←)`}
              >
                <ChevronLeft className="size-4" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => onNavigate(next.id)}
                className="grid size-10 place-items-center rounded-full border border-line bg-bg transition-transform hover:translate-x-0.5"
                aria-label={`Next project: ${next.title}`}
                title={`${next.title} (Alt + →)`}
              >
                <ChevronRight className="size-4" aria-hidden />
              </button>
            </div>
          ) : null}
        </div>
      </header>

      {/* Stage */}
      <div
        className={`relative flex min-h-0 flex-1 items-center justify-center overflow-auto ${
          framed ? 'bg-(--surface)/60 p-4 sm:p-8 dark:bg-(--surface-dark)/50' : 'p-0 md:p-4'
        }`}
      >
        {framed ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(var(--line)_1px,transparent_1px)] [background-size:22px_22px]"
          />
        ) : null}

        <div
          className={`relative flex h-full max-h-full flex-col overflow-hidden bg-white transition-[width,max-width,border-radius] duration-500 ease-(--ease-out-soft) ${
            device === 'mobile'
              ? 'rounded-[2.75rem] border-[10px] border-ink shadow-lift'
              : device === 'tablet'
                ? 'rounded-[2rem] border-[12px] border-ink shadow-lift'
                : 'w-full rounded-none border-line shadow-none md:rounded-2xl md:border md:shadow-lift'
          }`}
          style={framed ? { width: spec.width ?? undefined, maxWidth: '100%', maxHeight: spec.height ?? undefined } : undefined}
        >
          {/* Browser chrome for the desktop preview */}
          {!framed ? (
            <div aria-hidden className="hidden h-10 shrink-0 items-center gap-3 border-b border-line bg-raised px-4 md:flex">
              <div className="flex gap-1.5">
                <span className="size-3 rounded-full bg-[#ff5f57]" />
                <span className="size-3 rounded-full bg-[#febc2e]" />
                <span className="size-3 rounded-full bg-[#28c840]" />
              </div>
              <div className="mx-auto flex h-6 max-w-md flex-1 items-center justify-center rounded-md bg-bg px-3 text-xs text-muted">
                <span className="truncate">{displayUrl}</span>
              </div>
              <div className="w-[3.25rem]" />
            </div>
          ) : (
            device === 'mobile' && (
              <div aria-hidden className="absolute top-2 left-1/2 z-10 h-6 w-24 -translate-x-1/2 rounded-full bg-ink" />
            )
          )}

          <div className="relative min-h-0 flex-1">
            {load !== 'checking' && load !== 'error' ? (
              <iframe
                key={`${project.id}-${reloadKey}`}
                src={src}
                title={`${project.title} — interactive case study`}
                onLoad={() => setLoad('ready')}
                className="absolute inset-0 size-full border-0 bg-white"
                allow="fullscreen"
                referrerPolicy="same-origin"
              />
            ) : null}

            <AnimatePresence>
              {load === 'checking' || load === 'loading' ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.4 } }}
                  className="absolute inset-0 grid place-items-center bg-(--surface) dark:bg-(--surface-dark)"
                  role="status"
                >
                  <div className="flex flex-col items-center gap-5 px-6 text-center">
                    <img src={project.cover.src} alt="" className="h-40 w-auto object-contain opacity-90 drop-shadow-[0_20px_30px_rgb(16_22_46/0.25)] sm:h-56" />
                    <div className="flex items-center gap-3 text-sm font-medium text-ink/80 dark:text-white/80">
                      <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />
                      Opening {project.title}…
                    </div>
                    {slow ? (
                      <p className="max-w-xs text-sm text-ink/70 dark:text-white/70">
                        This is taking a while.{' '}
                        <a href={src} target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-4">
                          Open it in a new tab
                        </a>
                      </p>
                    ) : null}
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>

            {load === 'error' ? (
              <div role="alert" className="absolute inset-0 grid place-items-center bg-raised p-6">
                <div className="max-w-sm text-center">
                  <p className="font-display text-h3 font-bold">The case study didn&apos;t load.</p>
                  <p className="mt-2 text-muted">
                    The server may be offline. If you&apos;re running locally, start it with{' '}
                    <code className="rounded bg-bg px-1.5 py-0.5 text-fg">npm run dev</code>.
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    <button type="button" onClick={() => setReloadKey((k) => k + 1)} className="btn min-h-11 bg-fg text-sm text-bg">
                      <RotateCw className="size-4" aria-hidden /> Try again
                    </button>
                    <button type="button" onClick={() => onQuickLook(project.id)} className="btn min-h-11 border border-line text-sm">
                      Read the summary
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Project switcher */}
      {projects.length > 1 ? (
        <nav aria-label="Projects" className="flex shrink-0 justify-center border-t border-line bg-raised/85 px-3 py-2 backdrop-blur-xl">
          <ul className="flex gap-1 overflow-x-auto">
            {projects.map((p) => {
              const active = p.id === project.id;
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(p.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`relative flex h-9 items-center gap-2 rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors ${
                      active ? 'text-fg' : 'text-muted hover:text-fg'
                    }`}
                  >
                    {active ? (
                      <motion.span layoutId="project-pill" className="absolute inset-0 rounded-full bg-bg ring-1 ring-line" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
                    ) : null}
                    <span aria-hidden className="relative size-2 rounded-full" style={{ background: p.theme.accent }} />
                    <span className="relative">{p.title}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
    </motion.div>
  );
}
