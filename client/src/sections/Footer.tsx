import { AnimatePresence, motion, useScroll } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { SocialIcon } from '../components/SocialIcon';
import { profile, socials } from '../data/site';
import { useScrolled } from '../hooks/useScrolled';

const YEAR = new Date().getFullYear();

function scrollToTop() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  document.getElementById('main')?.focus({ preventScroll: true });
}

export function Footer() {
  const showFab = useScrolled(900);
  const { scrollYProgress } = useScroll();

  return (
    <>
      <footer className="relative overflow-hidden border-t border-line pt-14 pb-10">
        <div aria-hidden className="aurora ambient -bottom-40 left-1/3 size-[30rem] bg-[#c9c0ff]" />
        {/* Giant wordmark: outlined, fills with a gradient on hover */}
        <div className="container-page relative">
          <p
            aria-hidden
            className="footer-mark group cursor-default font-display text-[clamp(3.25rem,13vw,11rem)] leading-[0.9] font-extrabold tracking-tight select-none"
          >
            Let&apos;s create<span className="text-warm">.</span>
          </p>
        </div>
        <div className="container-page relative mt-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="flex items-center gap-2 font-display text-lg font-bold">
              <span>
                {profile.name}
                <span className="text-warm">.</span>
              </span>
              {/* a little cup of coffee, still steaming */}
              <svg aria-hidden viewBox="0 0 32 32" className="footer-cup size-6 text-accent" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path className="steam" d="M11 4c-1.5 1.5 1.5 3 0 5" />
                <path className="steam s2" d="M16 3c-1.5 1.5 1.5 3 0 5" />
                <path className="steam s3" d="M21 4c-1.5 1.5 1.5 3 0 5" />
                <path d="M6 13h19v6a7 7 0 0 1-7 7h-5a7 7 0 0 1-7-7z" fill="currentColor" fillOpacity=".15" />
                <path d="M25 15h1.5a3.5 3.5 0 0 1 0 7H24" />
              </svg>
            </p>
            <p className="text-sm text-muted">
              © {YEAR} · Designing simple, joyful experiences, one pixel at a time.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <ul className="flex gap-1" aria-label="Social links">
              {socials
                .filter((s) => s.href)
                .map((s) => (
                  <li key={s.kind}>
                    <a
                      href={s.href}
                      target={s.kind === 'email' || s.kind === 'phone' ? undefined : '_blank'}
                      rel={s.kind === 'email' || s.kind === 'phone' ? undefined : 'noreferrer'}
                      aria-label={s.label}
                      className="grid size-11 place-items-center rounded-full text-muted transition-colors hover:bg-accent-soft hover:text-fg"
                    >
                      <SocialIcon kind={s.kind} className="size-[1.125rem]" />
                    </a>
                  </li>
                ))}
            </ul>
            <button type="button" onClick={scrollToTop} className="btn min-h-11 border border-line px-4 text-sm">
              Back to top
              <ArrowUp className="size-4" aria-hidden />
            </button>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {showFab ? (
          <motion.button
            type="button"
            onClick={scrollToTop}
            initial={{ opacity: 0, y: 16, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.9 }}
            transition={{ duration: 0.3 }}
            className="fixed right-4 bottom-4 z-40 grid size-12 place-items-center rounded-full bg-fg text-bg shadow-lift transition-transform hover:-translate-y-0.5 sm:right-6 sm:bottom-6"
            aria-label="Back to top"
          >
            {/* how far down the page you are, drawn as a ring */}
            <svg aria-hidden viewBox="0 0 52 52" className="pointer-events-none absolute -inset-1 size-[calc(100%+0.5rem)] -rotate-90">
              <circle cx="26" cy="26" r="24" fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="2" className="text-fg" />
              <motion.circle cx="26" cy="26" r="24" fill="none" stroke="url(#fab-ring)" strokeWidth="2.5" strokeLinecap="round" style={{ pathLength: scrollYProgress }} />
              <defs>
                <linearGradient id="fab-ring" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#7c5cff" />
                  <stop offset=".55" stopColor="#e0579f" />
                  <stop offset="1" stopColor="#f0a23b" />
                </linearGradient>
              </defs>
            </svg>
            <ArrowUp className="size-5" aria-hidden />
          </motion.button>
        ) : null}
      </AnimatePresence>
    </>
  );
}
