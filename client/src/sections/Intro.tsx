import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { profile } from '../data/site';

/**
 * The opening screen, shown before the hero: a friendly hello and a hand of project cards.
 * The cards are dealt into a fan when the page opens and float gently. Hovering (or focusing)
 * a card lifts it out of the hand and shows what it is; clicking opens that case study.
 * "Step inside" glides down to the hero. Uses the site's colour tokens, so it reads the same
 * in the light and the dark theme. With reduced motion the fan simply appears.
 */

const CARDS = [
  { id: 'medely', name: 'Medely', tag: 'Medication care app', c: '#14b38a' },
  { id: 'noctra', name: 'Noctra', tag: 'OTT discovery app', c: '#e0579f' },
  { id: 'hando', name: 'Hando', tag: 'Parcel hand-off app', c: '#f0a020' },
  { id: 'volt', name: 'Volt', tag: 'EV charging app', c: '#7fb800' },
  { id: 'owlbee', name: 'OwlBee', tag: 'Student blogging web app', c: '#d9a400' },
  { id: 'finvora', name: 'Finvora', tag: 'Brand identity', c: '#4b7bec' },
  { id: 'grab-and-go', name: 'Grab & Go', tag: 'Packaging design', c: '#ec5b33' },
];

const ease = [0.22, 1, 0.36, 1] as const;

function useNarrow() {
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 639px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const on = () => setNarrow(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return narrow;
}

export function Intro() {
  const reduce = useReducedMotion();
  const narrow = useNarrow();
  const [active, setActive] = useState<number | null>(null);
  // On phones the hand holds five cards, with Volt in the middle.
  const cards = narrow ? CARDS.slice(1, 6) : CARDS;
  const n = cards.length;
  const mid = (n - 1) / 2;
  const spread = narrow ? 30 : 38;

  // On touch screens there is no hover, so the hand lifts each card in turn by itself.
  useEffect(() => {
    if (reduce || window.matchMedia('(hover: hover)').matches) return;
    let i = 0;
    const t = window.setInterval(() => {
      setActive(i % n);
      i += 1;
    }, 2200);
    return () => window.clearInterval(t);
  }, [reduce, n]);

  const glide = useCallback(() => {
    const hero = document.getElementById('top');
    if (hero) window.scrollTo({ top: hero.getBoundingClientRect().top + window.scrollY, behavior: reduce ? 'auto' : 'smooth' });
  }, [reduce]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || window.scrollY > window.innerHeight * 0.5) return;
      if (e.target instanceof HTMLElement && e.target.closest('a, button, input, textarea')) return;
      glide();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [glide]);

  const place = (i: number) => {
    const o = i - mid;
    let rotate = (o / (mid || 1)) * (spread / 2);
    let x = o * (narrow ? 31 : 58);
    let y = Math.abs(o) ** 1.6 * (narrow ? 3 : 3.2);
    let scale = 1;
    if (active !== null) {
      if (i === active) {
        rotate *= 0.25;
        y -= narrow ? 14 : 24;
        scale = 1.1;
      } else {
        x += Math.sign(i - active) * (narrow ? 10 : 16);
      }
    }
    return { opacity: 1, rotate, x: `${x}%`, y: `${y}%`, scale };
  };

  return (
    <section
      id="intro"
      aria-label={`Welcome to ${profile.name}'s portfolio`}
      className="relative flex min-h-[100svh] flex-col items-center justify-between overflow-hidden bg-bg px-6 pt-[11svh] pb-8 text-fg"
    >
      {/* Soft colour in the background and a fine dot grid */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="mesh-blob top-[-25%] left-[-12%] size-[36rem] bg-[#b9b0ff] opacity-50" />
        <div className="mesh-blob right-[-14%] bottom-[-30%] size-[32rem] bg-[#ffc9a3] opacity-45" style={{ animationDelay: '-8s' }} />
        <div className="intro-dots absolute inset-0" />
      </div>

      {/* Hello */}
      <div className="relative z-10 flex flex-col items-center text-center">
        <motion.p
          className="inline-flex items-center gap-2 rounded-full border border-line bg-raised/80 px-4 py-1.5 text-sm font-medium text-muted shadow-sm backdrop-blur"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
        >
          <span className="relative flex size-2">
            <span className="absolute inset-0 animate-ping rounded-full bg-[#22c55e] opacity-60 motion-reduce:hidden" />
            <span className="relative size-2 rounded-full bg-[#22c55e]" />
          </span>
          Open to UI/UX roles
        </motion.p>
        <motion.p
          className="mt-6 font-display text-[clamp(2.6rem,7.5vw,6rem)] leading-[0.95] font-extrabold tracking-[-0.035em]"
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 0.1 }}
        >
          Hi, I'm <span className="intro-name">{profile.firstName}</span>
          <motion.span
            aria-hidden
            className="ml-2 inline-block origin-[70%_80%]"
            animate={reduce ? undefined : { rotate: [0, 16, -8, 14, 0] }}
            transition={{ duration: 1.6, delay: 1.2, repeat: Infinity, repeatDelay: 4 }}
          >
            👋
          </motion.span>
        </motion.p>
        <motion.p
          className="mt-4 max-w-[34rem] text-[clamp(1rem,1.6vw,1.2rem)] text-muted"
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease, delay: 0.25 }}
        >
          A <b className="font-semibold text-fg">UI/UX Designer</b> who turns messy problems into apps people enjoy.{' '}
          <span className="font-hand text-[1.35em] text-accent">Pick a card, any card.</span>
        </motion.p>
      </div>

      {/* The hand of cards */}
      <div className="intro-hand relative z-10 my-4 w-full flex-1" onMouseLeave={() => setActive(null)}>
        {cards.map((p, i) => {
          const z = active === i ? 50 : 20 - Math.round(Math.abs(i - mid) * 2);
          return (
            <motion.a
              key={p.id}
              href={`/case-studies/${p.id}/`}
              className="intro-card"
              style={{ zIndex: z, ['--c' as string]: p.c }}
              initial={reduce ? false : { opacity: 0, y: '70%', rotate: 0, x: '0%', scale: 0.9 }}
              animate={place(i)}
              transition={
                active === null && !reduce
                  ? { type: 'spring', stiffness: 120, damping: 16, delay: 0.45 + i * 0.08 }
                  : { type: 'spring', stiffness: 260, damping: 24 }
              }
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              aria-label={`${p.name}, ${p.tag}. Open the case study`}
            >
              <span className="intro-card-float" style={{ animationDelay: `${-i * 0.7}s` }}>
                <img src={`/images/${p.id}/cover.webp`} alt="" loading="eager" decoding="async" draggable={false} />
                <span className="intro-card-label">
                  <i />
                  <b>{p.name}</b>
                  <small>{p.tag}</small>
                </span>
                <span className="intro-card-cta">View case study →</span>
              </span>
            </motion.a>
          );
        })}
      </div>

      {/* In */}
      <motion.div
        className="relative z-10 flex flex-col items-center gap-2"
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease, delay: 1.2 }}
      >
        <button
          type="button"
          onClick={glide}
          className="group inline-flex items-center gap-2 rounded-full bg-fg px-6 py-3 text-sm font-semibold text-bg shadow-lg transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          Step inside
          <svg viewBox="0 0 24 24" className="size-4 transition group-hover:translate-y-0.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M12 5v14M6 13l6 6 6-6" />
          </svg>
        </button>
      </motion.div>
    </section>
  );
}
