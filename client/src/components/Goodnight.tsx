import { AnimatePresence, motion, useReducedMotion, type PanInfo } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { profile } from '../data/site';
import { Doodle } from './Doodles';

/**
 * The closing scene. The site opens with a dark room and a lamp you switch on; at the very end the
 * same lamp hangs above the footer, still lit. Pulling its cord switches the light off and the page
 * fades into the night with a thank-you, a way to get in touch, and a way back.
 */

const STARS = Array.from({ length: 40 }, (_, i) => ({
  id: i,
  x: (i * 41.3 + 11) % 100,
  y: (i * 19.7 + 6) % 100,
  s: i % 6 === 0 ? 3 : 2,
  d: (i % 7) * 0.5,
  c: ['#ffffff', '#ffffff', '#ffd98a', '#ff9ec7', '#7ee0c3', '#c3b8ff'][i % 6]!,
}));

function LampSvg({ on, className = '' }: { on: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 160 110" className={className} aria-hidden>
      <defs>
        <linearGradient id="gn-shade" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#2f3160" />
          <stop offset="1" stopColor="#1b1c3d" />
        </linearGradient>
        <radialGradient id="gn-bulb" cx="50%" cy="40%" r="60%">
          <stop offset="0" stopColor="#fffbe8" />
          <stop offset="0.6" stopColor="#ffd98a" />
          <stop offset="1" stopColor="#f0a23b" />
        </radialGradient>
      </defs>
      <rect x="72" y="0" width="16" height="14" rx="3" fill="#2f3160" />
      <path d="M80 12 C 40 14, 12 52, 6 82 L 154 82 C 148 52, 120 14, 80 12 Z" fill="url(#gn-shade)" stroke="#4b4d8a" strokeWidth="2" />
      <path d="M6 82 L154 82" stroke={on ? '#ffd98a' : '#4b4d8a'} strokeWidth="3" strokeLinecap="round" />
      <circle
        cx="80"
        cy="88"
        r="15"
        fill={on ? 'url(#gn-bulb)' : '#3a3c66'}
        style={{ filter: on ? 'drop-shadow(0 0 14px #ffd98a) drop-shadow(0 0 32px #ffb84d)' : 'none', transition: 'filter 0.3s' }}
      />
    </svg>
  );
}

export function Goodnight() {
  const reduce = useReducedMotion() ?? false;
  const [lightOn, setLightOn] = useState(true);
  const [flicker, setFlicker] = useState(false);
  const [night, setNight] = useState(false);
  const cordRef = useRef<HTMLButtonElement>(null);
  const firstAction = useRef<HTMLAnchorElement>(null);
  const busy = useRef(false);

  const switchOff = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    if (reduce) {
      setLightOn(false);
      setNight(true);
      busy.current = false;
      return;
    }
    // A last little flicker, the light goes out, then the night falls.
    setFlicker(true);
    window.setTimeout(() => {
      setFlicker(false);
      setLightOn(false);
    }, 450);
    window.setTimeout(() => {
      setNight(true);
      busy.current = false;
    }, 800);
  }, [reduce]);

  const close = useCallback((then?: 'top' | 'contact') => {
    setNight(false);
    setLightOn(true);
    if (then === 'top') {
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    } else if (then === 'contact') {
      document.getElementById('contact')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    } else {
      window.setTimeout(() => cordRef.current?.focus({ preventScroll: true }), 50);
    }
  }, [reduce]);

  // While the night screen is open: no page scrolling, Escape switches the light back on.
  useEffect(() => {
    if (!night) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    const t = window.setTimeout(() => firstAction.current?.focus(), 400);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(t);
    };
  }, [night, close]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 30) switchOff();
  };

  const glowing = lightOn && !flicker;

  return (
    <>
      {/* The lamp hanging above the footer, still lit */}
      <div className="relative mx-auto -mt-14 mb-16 flex w-fit flex-col items-center sm:mb-6">
        <motion.div
          className="relative flex flex-col items-center"
          style={{ transformOrigin: '50% 0%' }}
          animate={reduce ? undefined : { rotate: [0, 1.5, -1.5, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        >
          <div className="h-12 w-[2px] bg-gradient-to-b from-transparent to-[color-mix(in_oklab,var(--fg)_35%,transparent)]" />
          <motion.div animate={flicker ? { opacity: [1, 0.35, 1, 0.5, 1] } : { opacity: 1 }} transition={{ duration: 0.45 }}>
            <LampSvg on={lightOn} className="w-28 sm:w-32" />
          </motion.div>
          {/* the pool of light it casts */}
          <div
            aria-hidden
            className="pointer-events-none absolute -z-10 top-[calc(100%-56px)] left-1/2 h-44 w-80 -translate-x-1/2 transition-opacity duration-500"
            style={{
              opacity: glowing ? 1 : 0,
              background: 'radial-gradient(ellipse 50% 50% at 50% 38%, rgb(255 209 138 / 0.45), transparent 100%)',
            }}
          />
        </motion.div>

        {/* Cord */}
        <div className="absolute top-12 left-1/2 ml-[4.5rem] flex flex-col items-center sm:ml-20">
          <span aria-hidden className="h-14 w-[2px] bg-[color-mix(in_oklab,var(--fg)_30%,transparent)]" />
          <motion.button
            ref={cordRef}
            type="button"
            onClick={switchOff}
            drag={reduce ? false : 'y'}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={onDragEnd}
            className="group relative -mt-0.5 grid size-7 cursor-grab touch-none place-items-center rounded-full active:cursor-grabbing"
            aria-label="Pull the cord to switch off the light and say goodnight"
          >
            <span className="relative size-5 rounded-full border-2 border-white/70 bg-gradient-to-br from-[#ffe08a] to-[#f0a23b] shadow-[0_0_16px_3px_rgb(255_209_102/0.45)] transition-transform duration-200 group-hover:scale-110 group-active:scale-95" />
          </motion.button>
          <p aria-hidden className="absolute top-[calc(100%+4px)] left-1/2 flex -translate-x-1/2 items-center gap-1 text-center font-hand text-xl leading-tight whitespace-nowrap text-[color-mix(in_oklab,var(--warm)_62%,var(--fg))] sm:top-[calc(100%-1.6rem)] sm:left-[calc(100%+4px)] sm:translate-x-0 sm:text-left sm:text-2xl">
            <svg viewBox="0 0 60 30" className="hidden h-5 w-10 sm:block" fill="none">
              <path d="M56 22 C 40 26, 20 22, 8 10 M6 18 L7 9 L16 9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>
              leaving?
              <br className="sm:hidden" /> switch me off
            </span>
          </p>
        </div>
      </div>

      {/* Lights out: the closing night screen */}
      <AnimatePresence>
        {night ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="goodnight-title"
            className="fixed inset-0 z-[70] grid place-items-center overflow-hidden bg-[#0b0b1e] px-6 text-center text-white"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0.2 : 0.9, ease: 'easeInOut' }}
          >
            {/* night sky */}
            <div aria-hidden className="pointer-events-none absolute inset-0">
              <div className="absolute -top-40 -left-40 size-[34rem] rounded-full bg-[radial-gradient(circle,rgb(140_120_255/0.28),transparent_65%)]" />
              <div className="absolute -right-40 -bottom-48 size-[38rem] rounded-full bg-[radial-gradient(circle,rgb(90_220_190/0.18),transparent_65%)]" />
              {STARS.map((s) => (
                <motion.span
                  key={s.id}
                  className="absolute rounded-full"
                  style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, background: s.c, boxShadow: `0 0 6px 1px ${s.c}99` }}
                  animate={reduce ? { opacity: 0.5 } : { opacity: [0.15, 0.9, 0.15] }}
                  transition={{ duration: 2.4 + (s.id % 4) * 0.7, repeat: Infinity, delay: s.d }}
                />
              ))}
              {/* a crescent moon, glowing softly */}
              <motion.svg
                viewBox="0 0 100 100"
                className="absolute top-[9%] right-[10%] w-16 sm:w-24"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reduce ? 0 : 0.6, duration: 1 }}
                style={{ filter: 'drop-shadow(0 0 18px rgb(255 217 138 / 0.55))' }}
              >
                <path d="M62 10 A 42 42 0 1 0 90 72 A 34 34 0 1 1 62 10 Z" fill="#ffd98a" />
              </motion.svg>
              <div className="absolute top-[14%] left-[12%] hidden w-10 sm:block" style={{ filter: 'drop-shadow(0 0 6px #ff9ec7)' }}>
                <div className="relative aspect-square w-10">
                  <Doodle kind="heart" className="inset-0 size-full" color="#ff9ec7" delay={0.8} />
                </div>
              </div>
              <div className="absolute bottom-[14%] left-[16%] hidden w-24 sm:block" style={{ filter: 'drop-shadow(0 0 6px #a99cff)' }}>
                <div className="relative aspect-[3/1] w-24">
                  <Doodle kind="squiggle" className="inset-0 size-full" color="#a99cff" delay={1.1} />
                </div>
              </div>
              <div className="absolute right-[18%] bottom-[18%] hidden w-9 sm:block" style={{ filter: 'drop-shadow(0 0 6px #7ee0c3)' }}>
                <div className="relative aspect-square w-9">
                  <Doodle kind="sparkle" className="inset-0 size-full" color="#7ee0c3" delay={1.3} />
                </div>
              </div>
            </div>

            <div className="relative flex max-w-xl flex-col items-center">
              {/* the lamp, now off, still swaying a little */}
              <motion.div
                aria-hidden
                style={{ transformOrigin: '50% 0%' }}
                animate={reduce ? undefined : { rotate: [0, 2, -2, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="mb-6 flex flex-col items-center"
              >
                <div className="h-10 w-[2px] bg-gradient-to-b from-white/0 to-white/40" />
                <LampSvg on={false} className="w-24" />
              </motion.div>

              <motion.p
                className="font-hand text-2xl text-[#ffd98a] sm:text-3xl"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reduce ? 0 : 0.5 }}
              >
                *click* … lights out.
              </motion.p>
              <motion.h2
                id="goodnight-title"
                className="mt-2 font-display text-[clamp(2rem,6vw,3.5rem)] leading-tight font-bold tracking-tight"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reduce ? 0 : 0.7 }}
              >
                Thanks for stopping by
                <span className="text-[#ffd98a]">.</span>
              </motion.h2>
              <motion.p
                className="mt-3 max-w-md text-white/70"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reduce ? 0 : 0.9 }}
              >
                I hope something here sparked an idea. If you&apos;d like to build it together, I&apos;d love to hear from you.
              </motion.p>

              <motion.div
                className="mt-8 flex flex-wrap items-center justify-center gap-3"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reduce ? 0 : 1.1 }}
              >
                <a
                  ref={firstAction}
                  href={`mailto:${profile.email}`}
                  className="btn min-h-11 bg-[#ffd98a] px-5 font-semibold text-[#1b1c3d] shadow-[0_0_30px_-4px_rgb(255_217_138/0.7)] transition-transform hover:-translate-y-0.5"
                >
                  Say hello ✨
                </a>
                <button
                  type="button"
                  onClick={() => close()}
                  className="btn min-h-11 border border-white/25 px-5 text-white hover:bg-white/10"
                >
                  Switch the light back on
                </button>
                <button
                  type="button"
                  onClick={() => close('top')}
                  className="btn min-h-11 px-4 text-white/70 underline-offset-4 hover:text-white hover:underline"
                >
                  Start again from the top
                </button>
              </motion.div>

              <motion.p
                className="mt-10 font-hand text-xl text-white/50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: reduce ? 0 : 1.5 }}
              >
                — {profile.name.split(' ')[0]}, goodnight 🌙
              </motion.p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
