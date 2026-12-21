import { AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform, type PanInfo } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ProjectWall } from '../components/ProjectWall';
import { Doodle } from '../components/Doodles';
import { profile } from '../data/site';

const ease = [0.22, 1, 0.36, 1] as const;

/** Fixed dust motes that drift in the lamp's beam (deterministic positions). */
const DUST = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  x: 38 + ((i * 17.3) % 24),
  y: 22 + ((i * 29.7) % 60),
  s: i % 4 === 0 ? 3 : 2,
  d: (i % 6) * 0.7,
  dur: 6 + (i % 5),
}));

const BURST = [
  { kind: 'star', x: -260, y: -40, c: '#ffd166', w: 'w-9' },
  { kind: 'sparkle', x: 250, y: -70, c: '#ff9ec7', w: 'w-8' },
  { kind: 'heart', x: -200, y: 140, c: '#ff9ec7', w: 'w-9' },
  { kind: 'squiggle', x: 230, y: 130, c: '#a99cff', w: 'w-24' },
  { kind: 'spiral', x: -320, y: 50, c: '#7ee0c3', w: 'w-10' },
  { kind: 'bulb', x: 320, y: 30, c: '#ffd166', w: 'w-9' },
] as const;

/**
 * A glimpse of what's inside: project covers float in the dark around the edges.
 * The pointer works like a torch that reveals them. They only tease: when the lamp
 * comes on they fade away, leaving the greeting on its own.
 * Positions are percentages of the room; `hideSm` cards are left out on phones.
 */

/**
 * Chalk doodles glowing on the dark wall, kept to the edges so they never cover the text.
 * `sm: 'only'` ones show on phones only; the rest on larger screens. They fade away with the project clips when the light comes on.
 */

/** Soft colour glows in the night sky (size in px, centre in %). */
const NEBULAE = [
  { x: 14, y: 22, s: 520, c: 'rgb(140 120 255 / 0.55)', o: 0.22 },
  { x: 88, y: 78, s: 560, c: 'rgb(90 220 190 / 0.5)', o: 0.18 },
  { x: 86, y: 14, s: 380, c: 'rgb(255 158 199 / 0.5)', o: 0.15 },
  { x: 20, y: 86, s: 420, c: 'rgb(255 209 138 / 0.45)', o: 0.13 },
  { x: 50, y: 60, s: 700, c: 'rgb(120 100 255 / 0.35)', o: 0.1 },
] as const;

/** Shooting stars: where they start, how far they fall, and how long the sky waits between them. */
const SHOOTING = [
  { x: 8, y: 60, r: 20, dx: 220, dy: 80, delay: 13, wait: 14 },
] as const;


/** Tiny stars that twinkle across the wall (deterministic positions). */
const TWINKLE_COLOURS = ['#ffffff', '#ffffff', '#ffffff', '#ffd98a', '#ff9ec7', '#7ee0c3', '#c3b8ff'];
const TWINKLES = Array.from({ length: 24 }, (_, i) => ({
  c: TWINKLE_COLOURS[i % TWINKLE_COLOURS.length]!,
  id: i,
  x: (i * 37.9 + 7) % 100,
  y: (i * 23.3 + 4) % 100,
  s: i % 5 === 0 ? 3 : 2,
  d: (i % 7) * 0.6,
  dur: 2.6 + (i % 4) * 0.8,
}));

/** What the site holds, shown as chips under the greeting while it is still dark. */

/**
 * The opening screen, shown before the hero: a dark room with a hanging lamp.
 * Pull the cord (drag it down, or click/tap it, or press Enter) and the light comes on,
 * the greeting appears, and the page glides down to the hero. Scrolling works too.
 */
export function Intro() {
  const reduce = useReducedMotion();
  const [lit, setLit] = useState(false);
  const [flicker, setFlicker] = useState(false);
  const [settled, setSettled] = useState(false);
  const busy = useRef(false);

  const glide = useCallback(() => {
    const hero = document.getElementById('top');
    if (hero) window.scrollTo({ top: hero.getBoundingClientRect().top + window.scrollY, behavior: reduce ? 'auto' : 'smooth' });
  }, [reduce]);

  const pull = useCallback(() => {
    if (busy.current) return;
    if (lit) {
      glide();
      return;
    }
    busy.current = true;
    if (reduce) {
      setLit(true);
      window.setTimeout(() => {
        glide();
        busy.current = false;
      }, 900);
      return;
    }
    // The bulb stutters, the whole wall of work lights up, it settles behind the greeting, then we glide down.
    setFlicker(true);
    window.setTimeout(() => {
      setFlicker(false);
      setLit(true);
    }, 520);
    window.setTimeout(() => setSettled(true), 1450);
    window.setTimeout(() => {
      glide();
      busy.current = false;
    }, 3600);
  }, [lit, glide, reduce]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || window.scrollY > window.innerHeight * 0.5) return;
      if (e.target instanceof HTMLElement && e.target.closest('a, button, input, textarea')) return;
      pull();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pull]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 36) pull();
  };

  const on = lit || flicker;
  // The cord is drawn inside the ball's own box, so it is always centred on it,
  // and it stretches as the ball is pulled down (its top stays where it hangs from).
  const cordY = useMotionValue(0);
  const cordHeight = useTransform(cordY, (v) => `calc(12vh + ${Math.max(0, v)}px)`);
  const roomRef = useRef<HTMLElement>(null);

  const phase = flicker ? 'flicker' : !lit ? 'dark' : settled || reduce ? 'settle' : 'reveal';

  return (
    <section
      ref={roomRef}
      id="intro"
      aria-label={`Welcome to ${profile.name}'s portfolio`}
      className="relative flex min-h-[100svh] flex-col items-center overflow-hidden bg-[#07081a] text-white"
    >
      {/* Room: faint wall texture + vignette */}
      <div aria-hidden className="absolute inset-0 opacity-[0.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:26px_26px]" />

      {/* Warm light filling the room */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        initial={false}
        animate={{ opacity: lit ? 1 : flicker ? [0, 0.8, 0.1, 0.9, 0.2] : 0 }}
        transition={lit ? { duration: 0.9, ease } : { duration: 0.5, times: [0, 0.2, 0.4, 0.7, 1] }}
        style={{
          background:
            'radial-gradient(70% 60% at 50% 26%, rgb(255 214 150 / 0.55), transparent 70%), radial-gradient(120% 90% at 50% 100%, rgb(169 156 255 / 0.35), transparent 70%), linear-gradient(180deg, #2a1f3f, #3b2a4a 55%, #2b2350)',
        }}
      />
      {/* Light cone from the lamp */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute top-[17vh] left-1/2 h-[90vh] w-[120vw] -translate-x-1/2 sm:w-[80vw]"
        initial={false}
        animate={{ opacity: lit ? 1 : flicker ? [0, 0.9, 0, 1, 0.3] : 0 }}
        transition={lit ? { duration: 0.6 } : { duration: 0.5, times: [0, 0.2, 0.4, 0.7, 1] }}
        style={{
          background: 'conic-gradient(from 180deg at 50% 0%, transparent 0 152deg, rgb(255 226 170 / 0.38) 180deg, transparent 208deg)',
          filter: 'blur(10px)',
        }}
      />
      {/* Dust in the beam */}
      {lit && !reduce ? (
        <div aria-hidden className="pointer-events-none absolute inset-0">
          {DUST.map((d) => (
            <motion.span
              key={d.id}
              className="absolute rounded-full bg-[#ffe7b8]"
              style={{ left: `${d.x}%`, top: `${d.y}%`, width: d.s, height: d.s }}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.8, 0], y: [0, -30, -60], x: [0, 8, -4] }}
              transition={{ duration: d.dur, repeat: Infinity, delay: d.d, ease: 'easeInOut' }}
            />
          ))}
        </div>
      ) : null}

      {/* Night sky behind everything: soft colour glows that breathe, and the odd shooting star */}
      <div aria-hidden className="intro-night intro-sky pointer-events-none absolute inset-0 overflow-hidden" data-lit={lit ? 'true' : 'false'}>
        {NEBULAE.map((n, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{ left: `${n.x}%`, top: `${n.y}%`, width: n.s, height: n.s, translateX: '-50%', translateY: '-50%', background: `radial-gradient(circle, ${n.c} 0%, transparent 65%)` }}
            initial={{ opacity: n.o }}
            animate={reduce ? { opacity: n.o } : { opacity: [n.o, n.o * 1.7, n.o], scale: [1, 1.12, 1] }}
            transition={{ duration: 9 + i * 2, repeat: Infinity, ease: 'easeInOut', delay: i }}
          />
        ))}
        {reduce
          ? null
          : SHOOTING.map((m, i) => (
              <motion.span
                key={i}
                className="absolute block h-px w-28 rounded-full"
                style={{ left: `${m.x}%`, top: `${m.y}%`, rotate: m.r, background: 'linear-gradient(90deg, transparent, rgb(255 255 255 / 0.85))', boxShadow: '0 0 6px rgb(255 255 255 / 0.5)' }}
                initial={{ opacity: 0, x: 0, y: 0 }}
                animate={{ opacity: [0, 1, 0], x: [0, m.dx], y: [0, m.dy] }}
                transition={{ duration: 1.1, repeat: Infinity, repeatDelay: m.wait, delay: m.delay, ease: 'easeOut' }}
              />
            ))}
      </div>

      {/* Twinkling stars on the dark wall */}
      <div aria-hidden className="intro-night pointer-events-none absolute inset-0" data-lit={lit ? 'true' : 'false'}>
        {TWINKLES.map((t) => (
          <motion.span
            key={t.id}
            className="absolute rounded-full"
            style={{ left: `${t.x}%`, top: `${t.y}%`, width: t.s, height: t.s, background: t.c, boxShadow: `0 0 6px 1px ${t.c}99` }}
            initial={{ opacity: 0.15 }}
            animate={reduce ? { opacity: 0.4 } : { opacity: [0.1, 0.85, 0.1], scale: [0.8, 1.3, 0.8] }}
            transition={{ duration: t.dur, repeat: Infinity, delay: t.d, ease: 'easeInOut' }}
          />
        ))}
      </div>

      {/* A glimpse of the work: real project screens on a wall, found with a spotlight in the dark */}
      <ProjectWall roomRef={roomRef} phase={phase} reduce={!!reduce} />

      {/* The torch itself: a soft glow that follows the pointer while it is dark */}
      {!lit && !reduce ? <div aria-hidden className="intro-torch pointer-events-none absolute inset-0" /> : null}

      {/* Lamp (sways gently) */}
      <motion.div
        aria-hidden
        className="relative z-10 flex flex-col items-center"
        style={{ transformOrigin: '50% 0%' }}
        animate={reduce ? undefined : { rotate: lit ? [0, 1.2, -1.2, 0] : [0, 2, -2, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className="h-[13vh] w-[2px] bg-gradient-to-b from-white/10 to-white/50" />
        <svg viewBox="0 0 160 110" className="w-36 sm:w-44">
          <defs>
            <linearGradient id="shade" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#2f3160" />
              <stop offset="1" stopColor="#1b1c3d" />
            </linearGradient>
            <radialGradient id="bulb" cx="50%" cy="40%" r="60%">
              <stop offset="0" stopColor="#fffbe8" />
              <stop offset="0.6" stopColor="#ffd98a" />
              <stop offset="1" stopColor="#f0a23b" />
            </radialGradient>
          </defs>
          <rect x="72" y="0" width="16" height="14" rx="3" fill="#2f3160" />
          <path d="M80 12 C 40 14, 12 52, 6 82 L 154 82 C 148 52, 120 14, 80 12 Z" fill="url(#shade)" stroke="#4b4d8a" strokeWidth="2" />
          <path d="M6 82 L154 82" stroke={on ? '#ffd98a' : '#4b4d8a'} strokeWidth="3" strokeLinecap="round" />
          <motion.circle
            cx="80"
            cy="88"
            r="15"
            fill={on ? 'url(#bulb)' : '#3a3c66'}
            animate={{ opacity: lit ? 1 : flicker ? [1, 0.3, 1, 0.4, 1] : 1 }}
            transition={{ duration: 0.5 }}
            style={{ filter: lit ? 'drop-shadow(0 0 18px #ffd98a) drop-shadow(0 0 40px #ffb84d)' : 'none' }}
          />
        </svg>
      </motion.div>

      {/* Pull cord (drag down or click) */}
      <div className="absolute top-[25vh] left-1/2 z-20 ml-24 flex -translate-x-1/2 flex-col items-center sm:ml-28">
        <motion.button
          type="button"
          onClick={pull}
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: 0.6 }}
          onDragEnd={onDragEnd}
          style={{ y: cordY }}
          className="group relative -mt-1 grid size-7 cursor-grab touch-none place-items-center rounded-full active:cursor-grabbing"
          aria-label={lit ? 'Go to the portfolio' : 'Pull the cord to turn on the light and enter'}
        >
          <motion.span
            aria-hidden
            className="pointer-events-none absolute bottom-[calc(100%-2px)] left-1/2 w-[2px] -translate-x-1/2 bg-white/35"
            style={{ height: cordHeight }}
          />
          {!lit && !reduce ? (
            <motion.span
              aria-hidden
              className="absolute inset-0 rounded-full bg-[#ffd166]"
              animate={{ scale: [1, 2.2], opacity: [0.6, 0] }}
              transition={{ duration: 1.6, repeat: Infinity }}
            />
          ) : null}
          <span aria-hidden className="relative size-6 rounded-full border-2 border-white/70 bg-gradient-to-br from-[#ffe08a] to-[#f0a23b] shadow-[0_0_20px_4px_rgb(255_209_102/0.5)] transition-transform duration-200 group-hover:scale-110 group-active:scale-95" />
        </motion.button>
        {/* hint */}
        <AnimatePresence>
          {!lit ? (
            <motion.p
              aria-hidden
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.8 }}
              className="absolute top-[calc(100%+8px)] left-1/2 flex -translate-x-1/2 items-center gap-1.5 font-hand text-2xl whitespace-nowrap text-[#ffd98a] sm:-top-2 sm:left-[calc(100%+6px)] sm:translate-x-0 sm:text-[1.7rem]"
            >
              <svg viewBox="0 0 60 30" className="hidden h-6 w-12 sm:block" fill="none">
                <path d="M56 22 C 40 26, 20 22, 8 10 M6 18 L7 9 L16 9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              pull me!
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Copy */}
      <div className="relative z-10 mt-[12vh] flex flex-1 flex-col items-center px-6 text-center">
        <AnimatePresence mode="wait">
          {!lit ? (
            <motion.div
              key="dark"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.8, delay: 0.3 } }}
              exit={{ opacity: 0, y: -10, transition: { duration: 0.2 } }}
            >
              <p className="font-display text-[clamp(2rem,1.4rem+3vw,3.5rem)] leading-tight font-bold text-white/85">It&apos;s a little dark in here…</p>
              <p className="mt-3 text-lg text-white/50">Pull the cord to switch on the light.</p>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2.4, duration: 0.8 }}
                className="mx-auto mt-10 max-w-[24rem] font-hand text-2xl leading-snug text-[#ffd98a]/80"
              >
                psst… my work is hiding in the dark.{' '}
                <span className="intro-hint-hover">Move your cursor to shine a light 🔦</span>
                <span className="intro-hint-touch">Pull the cord to switch it all on 💡</span>
              </motion.p>
            </motion.div>
          ) : (
            <motion.div key="lit" className="relative">
              {/* doodle burst */}
              {!reduce
                ? BURST.map((b, i) => (
                    <motion.div
                      key={i}
                      aria-hidden
                      className="absolute top-1/2 left-1/2"
                      initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
                      animate={{ x: b.x, y: b.y, scale: 1, opacity: 1 }}
                      transition={{ delay: 0.25 + i * 0.05, type: 'spring', stiffness: 160, damping: 14 }}
                    >
                      <Doodle kind={b.kind} className={`-translate-x-1/2 -translate-y-1/2 ${b.w}`} color={b.c} stroke={3} />
                    </motion.div>
                  ))
                : null}
              <motion.p
                initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.8, ease, delay: 0.15 }}
                className="font-display text-[clamp(2.6rem,1.6rem+5vw,5.5rem)] leading-[1.02] font-extrabold tracking-tight"
              >
                Hi, I&apos;m <span className="bg-gradient-to-r from-[#ffd98a] via-[#ff9ec7] to-[#a99cff] bg-clip-text text-transparent">{profile.firstName}</span>{' '}
                <motion.span
                  aria-hidden
                  className="inline-block origin-[70%_70%]"
                  animate={reduce ? undefined : { rotate: [0, 18, -8, 18, 0] }}
                  transition={{ duration: 1.6, delay: 0.6 }}
                >
                  👋
                </motion.span>
              </motion.p>
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease, delay: 0.45 }}
                className="mx-auto mt-4 max-w-xl text-lg text-white/80 sm:text-xl"
              >
                UI/UX designer — turning ideas into experiences that make everyday life simpler.
              </motion.p>
              <motion.button
                type="button"
                onClick={glide}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease, delay: 0.75 }}
                className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 font-semibold text-ink shadow-[0_0_40px_-6px_rgb(255_217_138/0.8)] transition-transform hover:-translate-y-0.5"
              >
                Come on in <ArrowDown className="size-4" aria-hidden />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Skip / scroll hint */}
      <button
        type="button"
        onClick={glide}
        className="relative z-10 mb-6 flex flex-col items-center gap-2 text-sm font-medium text-white/45 transition-colors hover:text-white/80"
      >
        or scroll
        <motion.span animate={reduce ? undefined : { y: [0, 6, 0] }} transition={{ duration: 1.6, repeat: Infinity }} className="grid size-9 place-items-center rounded-full border border-white/25">
          <ArrowDown className="size-4" aria-hidden />
        </motion.span>
      </button>
    </section>
  );
}
