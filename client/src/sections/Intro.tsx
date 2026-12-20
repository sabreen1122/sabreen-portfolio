import { AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform, type PanInfo } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { Doodle } from '../components/Doodles';
import { processSteps, profile } from '../data/site';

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
const TEASER = [
  { id: 'medely', title: 'Medely', tag: 'Healthcare app', src: '/images/medely/dashboard.webp', tall: true, bg: '#E3F4F0', glow: '#7ee0c3', x: 7, y: 16, r: -8, hideSm: false },
  { id: 'noctra', title: 'Noctra', tag: 'OTT discovery', src: '/images/noctra/cover.webp', tall: false, bg: '#2A1030', glow: '#ff7ac8', x: 4, y: 50, r: 5, hideSm: true, lgOnly: true },
  { id: 'hando', title: 'Hando', tag: 'Parcel hand-off', src: '/images/hando/cover.webp', tall: true, bg: '#EEEAFE', glow: '#a99cff', x: 15, y: 70, r: -4, hideSm: true },
  { id: 'owlbee', title: 'OwlBee', tag: 'Student web app', src: '/images/owlbee/cover.webp', tall: false, bg: '#E6EEFF', glow: '#8fb4ff', x: 76, y: 12, r: 6, hideSm: true },
  { id: 'finvora', title: 'Finvora', tag: 'Brand identity', src: '/images/finvora/cover.webp', tall: false, bg: '#0E1F3A', glow: '#ffd98a', x: 82, y: 47, r: -6, hideSm: true, lgOnly: true },
  { id: 'grab-and-go', title: 'Grab & Go', tag: 'Packaging', src: '/images/grab-and-go/cover.webp', tall: false, bg: '#FFF1C9', glow: '#ffb066', x: 70, y: 74, r: 4, hideSm: true },
  { id: 'volt', title: 'Volt', tag: 'EV charging app', src: '/images/volt/cover.webp', tall: false, bg: '#C8F25A', glow: '#c8f25a', x: 23, y: 5, r: -5, hideSm: true, lgOnly: true },
] as const;

/**
 * Chalk doodles glowing on the dark wall, kept to the edges so they never cover the text.
 * `sm: 'only'` ones show on phones only; the rest on larger screens. They fade away with the project clips when the light comes on.
 */
const NIGHT_DOODLES = [
  { kind: 'sparkle', x: 40, y: 5, w: 'w-8', c: '#ffd98a', sm: false },
  { kind: 'star', x: 69, y: 4, w: 'w-7', c: '#ff9ec7', sm: false },
  { kind: 'star', x: 86, y: 13, w: 'w-7', c: '#ff9ec7', sm: 'only' },
  { kind: 'sparkle', x: 8, y: 6, w: 'w-6', c: '#7ee0c3', sm: 'only' },
  { kind: 'spiral', x: 28, y: 86, w: 'w-10', c: '#7ee0c3', sm: false },
  { kind: 'heart', x: 6, y: 88, w: 'w-8', c: '#ff9ec7', sm: false },
  { kind: 'squiggle', x: 88, y: 71, w: 'w-24', c: '#a99cff', sm: false },
  { kind: 'sparkle', x: 92, y: 33, w: 'w-6', c: '#7ee0c3', sm: false },
  { kind: 'cloud', x: 58, y: 89, w: 'w-12', c: '#c3b8ff', sm: false },
  { kind: 'star', x: 94, y: 90, w: 'w-6', c: '#ffd98a', sm: false },
] as const;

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
  { x: 22, y: 6, r: 28, dx: 260, dy: 140, delay: 2.5, wait: 9 },
  { x: 72, y: 3, r: 152, dx: -240, dy: 130, delay: 7.5, wait: 11 },
  { x: 8, y: 60, r: 20, dx: 220, dy: 80, delay: 13, wait: 14 },
] as const;

/** Glowing question marks floating near the hidden clips (desktop). */
const QUESTION_MARKS = [
  { x: 94, y: 5, r: 12, c: '#ffd98a' },
  { x: 95, y: 38, r: -10, c: '#ff9ec7' },
  { x: 90, y: 92, r: 8, c: '#7ee0c3' },
  { x: 42, y: 22, r: -8, c: '#a99cff' },
] as const;

/** Tiny stars that twinkle across the wall (deterministic positions). */
const TWINKLE_COLOURS = ['#ffffff', '#ffffff', '#ffffff', '#ffd98a', '#ff9ec7', '#7ee0c3', '#c3b8ff'];
const TWINKLES = Array.from({ length: 48 }, (_, i) => ({
  c: TWINKLE_COLOURS[i % TWINKLE_COLOURS.length]!,
  id: i,
  x: (i * 37.9 + 7) % 100,
  y: (i * 23.3 + 4 + (i > 25 ? 11 : 0)) % 100,
  s: i % 5 === 0 ? 3 : 2,
  d: (i % 7) * 0.6,
  dur: 2.6 + (i % 4) * 0.8,
}));

/** What the site holds, shown as chips under the greeting while it is still dark. */
const INSIDE = [`${TEASER.length} case studies`, `${processSteps.length}-step process`, 'A design quiz', 'Certificates', 'Resume'];

/**
 * The opening screen, shown before the hero: a dark room with a hanging lamp.
 * Pull the cord (drag it down, or click/tap it, or press Enter) and the light comes on,
 * the greeting appears, and the page glides down to the hero. Scrolling works too.
 */
export function Intro() {
  const reduce = useReducedMotion();
  const [lit, setLit] = useState(false);
  const [flicker, setFlicker] = useState(false);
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
    // A little flicker, then the light holds, then we glide down.
    setFlicker(true);
    window.setTimeout(() => {
      setFlicker(false);
      setLit(true);
    }, 520);
    window.setTimeout(() => {
      glide();
      busy.current = false;
    }, 3300);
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
  // The project clips hide in the dark. Each one sharpens as the pointer comes near (--torch)
  // or when it gets a brief random glimpse (--peek); index.css turns those into blur and light.
  const clipRefs = useRef<(HTMLElement | null)[]>([]);
  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const r = roomRef.current?.getBoundingClientRect();
    if (!r || reduce || lit) return;
    roomRef.current!.style.setProperty('--mx', `${e.clientX - r.left}px`);
    roomRef.current!.style.setProperty('--my', `${e.clientY - r.top}px`);
    for (const el of clipRefs.current) {
      if (!el) continue;
      const b = el.getBoundingClientRect();
      const d = Math.hypot(e.clientX - (b.left + b.width / 2), e.clientY - (b.top + b.height / 2));
      el.style.setProperty('--torch', Math.min(1, Math.max(0, 1 - (d - 70) / 230)).toFixed(2));
    }
  };

  // When the pointer leaves the room, every clip sinks back into the dark.
  const hideAll = () => {
    for (const el of clipRefs.current) el?.style.setProperty('--torch', '0');
  };
  useEffect(() => {
    const reset = () => {
      for (const el of clipRefs.current) el?.style.setProperty('--torch', '0');
    };
    document.documentElement.addEventListener('mouseleave', reset);
    window.addEventListener('blur', reset);
    return () => {
      document.documentElement.removeEventListener('mouseleave', reset);
      window.removeEventListener('blur', reset);
    };
  }, []);

  // Every couple of seconds one clip flickers into focus, then sinks back into the dark.
  useEffect(() => {
    if (reduce || lit) return;
    let n = -1;
    let off = 0;
    const tick = window.setInterval(() => {
      const visible = clipRefs.current.filter((el): el is HTMLElement => Boolean(el?.offsetParent));
      if (!visible.length) return;
      // A random clip each time (never the same one twice in a row), so no project is favoured.
      let k = Math.floor(Math.random() * visible.length);
      if (visible.length > 1 && k === n) k = (k + 1) % visible.length;
      n = k;
      const el = visible[k]!;
      el.style.setProperty('--peek', '1');
      off = window.setTimeout(() => el.style.setProperty('--peek', '0'), 1300);
    }, 2600);
    return () => {
      window.clearInterval(tick);
      window.clearTimeout(off);
    };
  }, [reduce, lit]);

  return (
    <section
      ref={roomRef}
      onPointerMove={onPointerMove}
      onPointerLeave={hideAll}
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

      {/* A glimpse of the work: clips hiding in the dark, revealed by the torch or a brief glimpse, gone once the light is on */}
      <div
        aria-hidden
        className="intro-teaser pointer-events-none absolute inset-0"
        data-lit={lit ? 'true' : 'false'}
      >
        {TEASER.map((t, i) => (
          <motion.figure
            key={t.id}
            ref={(el: HTMLElement | null) => {
              clipRefs.current[i] = el;
            }}
            className={`intro-clip absolute m-0 top-[var(--ys)] left-[var(--xs)] sm:top-[var(--y)] sm:left-[var(--x)] ${t.hideSm ? ('lgOnly' in t && t.lgOnly ? 'hidden lg:block' : 'hidden md:block') : ''}`}
            style={
              {
                '--x': `${t.x}%`,
                '--y': `${t.y}%`,
                // On phones a clip can sit somewhere else, so it stays clear of the cord.
                '--xs': `${'xs' in t ? t.xs : t.x}%`,
                '--ys': `${'ys' in t ? t.ys : t.y}%`,
                // Each screen glows in its project's own colour, breathing slightly out of step with the others.
                '--glow': t.glow,
                '--d': `${-i * 0.7}s`,
              } as CSSProperties
            }
            initial={{ opacity: 0, y: 30, rotate: t.r }}
            animate={
              reduce
                ? { opacity: 1, y: 0, rotate: t.r }
                : { opacity: 1, y: [0, -12, 0], rotate: [t.r, t.r + 1.5, t.r] }
            }
            transition={
              reduce
                ? { duration: 0.6 }
                : {
                    opacity: { duration: 1.2, delay: 0.6 + i * 0.18 },
                    y: { duration: 7 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 0.4 },
                    rotate: { duration: 9 + i, repeat: Infinity, ease: 'easeInOut' },
                  }
            }
          >
            <div className="relative">
            <span className="intro-clip-glow" />
            <div
              className={`intro-clip-card relative overflow-hidden rounded-2xl border shadow-[0_30px_60px_-20px_rgb(0_0_0/0.8)] ${t.tall ? 'h-[clamp(130px,19vw,230px)] w-[clamp(72px,10vw,120px)]' : 'h-[clamp(88px,10vw,140px)] w-[clamp(120px,15vw,200px)]'}`}
              style={{ background: t.bg }}
            >
              <img src={t.src} alt="" loading="lazy" decoding="async" className={`size-full ${t.tall ? 'object-contain p-1.5' : 'object-cover'}`} />
              {/* a soft sheen sweeping across the screen now and then */}
              <span className="intro-clip-sheen" />
            </div>
            </div>
            {/* "Case 01 · ???" until it is revealed, then the project's name */}
            <figcaption className="relative mt-2 hidden h-4 text-[0.7rem] sm:block font-semibold tracking-[0.18em] uppercase">
              <span className="intro-clip-q absolute left-0 whitespace-nowrap text-white/45">Case {String(i + 1).padStart(2, '0')} · ???</span>
              <span className="intro-clip-name absolute left-0 whitespace-nowrap text-[#ffd98a]">
                {t.title} <span className="font-normal tracking-normal text-white/60 normal-case">· {t.tag}</span>
              </span>
            </figcaption>
          </motion.figure>
        ))}
      </div>
      {/* Chalk doodles, question marks and twinkling stars on the dark wall */}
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
        {NIGHT_DOODLES.map((d, i) => (
          <div
            key={d.kind + i}
            className={`absolute ${d.w} aspect-square ${d.sm === 'only' ? 'sm:hidden' : d.sm ? '' : 'hidden sm:block'}`}
            style={{ left: `${d.x}%`, top: `${d.y}%`, filter: `drop-shadow(0 0 6px ${d.c})`, opacity: 0.75 }}
          >
            <Doodle kind={d.kind} className="inset-0 size-full" color={d.c} stroke={3} delay={0.6 + i * 0.25} />
          </div>
        ))}
        {QUESTION_MARKS.map((q, i) => (
          <motion.span
            key={i}
            className="absolute hidden font-hand text-4xl font-bold md:block"
            style={{ left: `${q.x}%`, top: `${q.y}%`, color: q.c, textShadow: `0 0 14px ${q.c}`, rotate: q.r }}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={reduce ? { opacity: 0.7, scale: 1 } : { opacity: [0.25, 0.85, 0.25], scale: [0.95, 1.1, 0.95], y: [0, -6, 0] }}
            transition={reduce ? { duration: 0.6 } : { duration: 3.2 + i * 0.5, repeat: Infinity, delay: 1 + i * 0.7, ease: 'easeInOut' }}
          >
            ?
          </motion.span>
        ))}
      </div>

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
              <p className="mt-10 text-xs font-semibold tracking-[0.3em] text-white/35 uppercase">A glimpse of what&apos;s inside</p>
              <ul className="mx-auto mt-4 flex max-w-xl flex-wrap justify-center gap-2" aria-label="What's inside">
                {INSIDE.map((item, i) => (
                  <motion.li
                    key={item}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.2 + i * 0.12, duration: 0.5, ease }}
                    className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-sm text-white/70 backdrop-blur"
                  >
                    {item}
                  </motion.li>
                ))}
              </ul>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2.4, duration: 0.8 }}
                className="mx-auto mt-7 max-w-[22rem] font-hand text-2xl leading-snug text-[#ffd98a]/80"
              >
                psst… {TEASER.length} projects are hiding in the dark.{' '}
                <span className="intro-hint-hover">Move your cursor to peek 👀</span>
                <span className="intro-hint-touch">Pull the cord to see them 👀</span>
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
