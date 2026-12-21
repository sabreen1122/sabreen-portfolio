import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ProjectWall } from '../components/ProjectWall';
import { profile } from '../data/site';

/**
 * The opening screen, shown before the hero. Sabreen's name is cut out of the page like a
 * stencil, and through its letters you can see a wall of real screens from her projects,
 * drifting slowly. Scrolling (or "Step inside") zooms through the letters into the work,
 * and the hero follows. With reduced motion it is a still stencil and a plain scroll.
 */

const TICKER = [
  { name: 'Volt', tag: 'EV charging app', c: '#8fbf1f' },
  { name: 'Medely', tag: 'Medication care', c: '#22a884' },
  { name: 'Hando', tag: 'Parcel hand-off', c: '#e39a1d' },
  { name: 'Noctra', tag: 'OTT discovery', c: '#e0579f' },
  { name: 'OwlBee', tag: 'Learning community', c: '#d4a300' },
  { name: 'Finvora', tag: 'Brand identity', c: '#4b7bec' },
  { name: 'Grab & Go', tag: 'Packaging design', c: '#ec5b33' },
];

const ease = [0.22, 1, 0.36, 1] as const;

export function Intro() {
  const reduce = useReducedMotion();
  const roomRef = useRef<HTMLElement>(null);
  const name = profile.firstName;
  // On phones the name sits on two lines, so the letters stay big enough to see through.
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 639px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const on = () => setNarrow(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const cut = Math.floor(name.length / 2);
  const letters = narrow ? (
    <>
      <tspan x="50%" dy="-0.34em">{name.slice(0, cut)}</tspan>
      <tspan x="50%" dy="0.76em">{name.slice(cut)}</tspan>
    </>
  ) : (
    name
  );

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

  // Scroll drives the zoom: 0 when the intro fills the screen, 1 when its pinned part ends.
  const { scrollYProgress } = useScroll({ target: roomRef, offset: ['start start', 'end end'] });
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  const stencilScale = useTransform(p, [0, 0.8], [1, 11], { ease: (t) => t * t * t });
  const stencilOpacity = useTransform(p, [0.45, 0.8], [1, 0]);
  const copyOpacity = useTransform(p, [0, 0.18], [1, 0]);
  const copyY = useTransform(p, [0, 0.18], [0, -40]);
  const washOpacity = useTransform(p, [0.4, 0.8], [1, 0]);
  const wallScroll = useTransform(p, [0, 0.8, 1], [1.22, 1, 0.96]);

  // The wall leans a little towards the pointer, so the letters feel like a window.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const wallX = useSpring(mx, { stiffness: 50, damping: 18 });
  const wallY = useSpring(my, { stiffness: 50, damping: 18 });
  const onPointerMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== 'mouse') return;
    mx.set((e.clientX / window.innerWidth - 0.5) * -60);
    my.set((e.clientY / window.innerHeight - 0.5) * -40);
  };

  return (
    <section
      ref={roomRef}
      id="intro"
      aria-label={`Welcome to ${profile.name}'s portfolio`}
      className="relative h-[220svh] bg-[#12132b] text-fg motion-reduce:h-[100svh]"
      onPointerMove={onPointerMove}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* The work, seen through the letters */}
        <ProjectWall scale={reduce ? 1.1 : wallScroll} x={wallX} y={wallY} />
        <motion.div aria-hidden className="intro-wash" style={reduce ? undefined : { opacity: washOpacity }} />

        {/* The page itself, with the name cut out of it; its shadow falls into the letters like cut paper */}
        <motion.svg
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full"
          style={reduce ? undefined : { scale: stencilScale, opacity: stencilOpacity }}
        >
          <defs>
            <mask id="intro-stencil" maskUnits="userSpaceOnUse">
              <rect width="100%" height="100%" fill="white" />
              <motion.text
                x="50%"
                y="50%"
                textAnchor="middle"
                dominantBaseline="central"
                className="intro-stencil-text font-display"
                initial={reduce ? false : { opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.1, ease, delay: 0.15 }}
              >
                {letters}
              </motion.text>
            </mask>
          </defs>
          <g className="intro-stencil-shadow">
            <rect width="100%" height="100%" mask="url(#intro-stencil)" className="intro-stencil-page" />
          </g>
        </motion.svg>

        {/* Words around the name; they drift away as you scroll in */}
        <motion.div className="relative z-10 flex h-full flex-col items-center px-6 text-center" style={reduce ? undefined : { opacity: copyOpacity, y: copyY }}>
          <motion.p
            className="intro-chip inline-flex items-center gap-2 rounded-full border border-line bg-raised/80 px-4 py-1.5 text-sm font-medium text-muted backdrop-blur"
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
          >
            <span className="size-2 rounded-full bg-accent" />
            Hello, I'm a UI/UX Designer
          </motion.p>

          <p className="sr-only">{profile.name}, UI/UX Designer</p>

          <motion.div
            className="intro-after flex flex-col items-center gap-5"
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.6 }}
          >
            <p className="max-w-[30rem] text-lg text-muted">
              Seven projects are hiding <span className="font-hand text-2xl text-accent">inside my name.</span>
            </p>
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

          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
            <div className="mesh-blob top-[-30%] left-[-15%] size-[34rem] bg-[#b9b0ff] opacity-50" />
            <div className="mesh-blob right-[-15%] bottom-[-35%] size-[30rem] bg-[#ffd29a] opacity-50" style={{ animationDelay: '-8s' }} />
          </div>

          {/* The projects, named, sliding past along the bottom */}
          <motion.div
            className="intro-ticker absolute inset-x-0 bottom-6 overflow-hidden"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1 }}
          >
            <div className="intro-ticker-track">
              {[...TICKER, ...TICKER].map((t, i) => (
                <span key={i} aria-hidden={i >= TICKER.length} className="inline-flex items-center gap-2 px-6 text-sm whitespace-nowrap text-muted">
                  <i className="size-2 rounded-full" style={{ background: t.c }} />
                  <b className="font-semibold text-fg">{t.name}</b> {t.tag}
                </span>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
