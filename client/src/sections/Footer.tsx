import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { Goodnight } from '../components/Goodnight';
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

  return (
    <>
      <footer className="relative overflow-hidden border-t border-line pt-14 pb-10">
        <div aria-hidden className="aurora ambient -bottom-40 left-1/3 size-[30rem] bg-[#c9c0ff]" />
        {/* Closing scene: the lamp from the intro, still lit; pull to switch it off */}
        <Goodnight />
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
            <p className="font-display text-lg font-bold">
              {profile.name}
              <span className="text-warm">.</span>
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
            <ArrowUp className="size-5" aria-hidden />
          </motion.button>
        ) : null}
      </AnimatePresence>
    </>
  );
}
