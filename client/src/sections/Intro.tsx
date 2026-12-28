import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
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
const WORDS = ['enjoy', 'love', 'trust', 'remember'];

/** The last word of the line swaps every couple of seconds, sliding up like a ticker. */
function RotatingWord({ reduce }: { reduce: boolean }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const t = window.setInterval(() => setI((v) => (v + 1) % WORDS.length), 2400);
    return () => window.clearInterval(t);
  }, [reduce]);
  return (
    <span className="intro-word">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.b
          key={WORDS[i]}
          className="inline-block font-semibold text-fg"
          initial={{ y: '0.9em', opacity: 0, filter: 'blur(4px)' }}
          animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
          exit={{ y: '-0.9em', opacity: 0, filter: 'blur(4px)' }}
          transition={{ duration: 0.45, ease }}
        >
          {WORDS[i]}
        </motion.b>
      </AnimatePresence>
      <span className="sr-only">enjoy</span>
    </span>
  );
}

/** Tilt a card towards the pointer, with a light glare that follows it. */
function tilt(e: MouseEvent<HTMLElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const px = (e.clientX - r.left) / r.width;
  const py = (e.clientY - r.top) / r.height;
  el.style.setProperty('--ry', `${(px - 0.5) * 16}deg`);
  el.style.setProperty('--rx', `${(0.5 - py) * 12}deg`);
  el.style.setProperty('--gx', `${px * 100}%`);
  el.style.setProperty('--gy', `${py * 100}%`);
}
function untilt(e: MouseEvent<HTMLElement>) {
  const el = e.currentTarget;
  el.style.setProperty('--ry', '0deg');
  el.style.setProperty('--rx', '0deg');
}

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

/** A design-tool cursor with a name tag that wanders along a loop. */
function Cursor({ label, color, path, delay, className, reduce }: { label: string; color: string; path: { x: number[]; y: number[] }; delay: number; className: string; reduce: boolean }) {
  return (
    <motion.div
      aria-hidden
      className={`pointer-events-none absolute ${className}`}
      initial={{ opacity: 0 }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, x: path.x, y: path.y }}
      transition={{ opacity: { duration: 0.5, delay }, x: { duration: 11, repeat: Infinity, ease: 'easeInOut', delay }, y: { duration: 11, repeat: Infinity, ease: 'easeInOut', delay } }}
    >
      <svg viewBox="0 0 24 24" className="size-6 drop-shadow-md" style={{ color }}>
        <path d="M3 2l7.5 19 2.6-7.9L21 10.5z" fill="currentColor" stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
      <span className="ml-4 -mt-1 inline-block rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-white shadow-md" style={{ background: color }}>
        {label}
      </span>
    </motion.div>
  );
}

/** Small floating UI stickers: a colour palette, a type specimen, a rating and a success stat. */
function Floaties({ reduce }: { reduce: boolean }) {
  const pop = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, scale: 0.6, y: 10 },
    animate: { opacity: 1, scale: 1, y: 0 },
    transition: { type: 'spring' as const, stiffness: 200, damping: 16, delay },
  });
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-[5]">
      {/* colour palette */}
      <motion.div className="intro-sticker top-[16%] left-[7%] hidden -rotate-6 xl:flex" {...pop(1.1)}>
        <span className="intro-float flex items-center gap-1.5" style={{ animationDelay: '-1s' }}>
          {['#6a4cff', '#c64fd6', '#ff6a7a', '#ff9a3c', '#14b38a'].map((c) => (
            <i key={c} className="size-5 rounded-full ring-2 ring-white/70" style={{ background: c }} />
          ))}
        </span>
      </motion.div>
      {/* type specimen */}
      <motion.div className="intro-sticker top-[13%] right-[8%] hidden rotate-6 xl:flex" {...pop(1.25)}>
        <span className="intro-float flex items-center gap-3" style={{ animationDelay: '-3s' }}>
          <span className="font-display text-3xl leading-none font-extrabold">Aa</span>
          <span className="text-left text-[11px] leading-tight text-muted">
            <b className="block text-xs text-fg">Bricolage</b>Display · 800
          </span>
        </span>
      </motion.div>
      {/* usability rating */}
      <motion.div className="intro-sticker top-[38%] left-[11%] hidden rotate-3 xl:flex" {...pop(1.4)}>
        <span className="intro-float flex items-center gap-2" style={{ animationDelay: '-2s' }}>
          <span className="text-sm tracking-tight text-[#f5b301]">★★★★★</span>
          <span className="text-xs font-semibold">Usability tested</span>
        </span>
      </motion.div>
      {/* a result */}
      <motion.div className="intro-sticker top-[36%] right-[10%] hidden -rotate-3 xl:flex" {...pop(1.55)}>
        <span className="intro-float flex items-center gap-2.5" style={{ animationDelay: '-4s' }}>
          <span className="grid size-8 place-items-center rounded-lg bg-[#14b38a]/15 text-[#14b38a]">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 16l5-5 4 4 7-7M15 8h5v5" />
            </svg>
          </span>
          <span className="text-left text-[11px] leading-tight text-muted">
            <b className="block text-sm text-fg">Research-led</b>design decisions
          </span>
        </span>
      </motion.div>
      {/* sparkles by the wave */}
      {[
        ['top-[20%] left-[calc(50%+min(25vw,21rem))]', 1.8, 18],
        ['top-[31%] left-[calc(50%-min(27vw,23rem))]', 2.1, 14],
      ].map(([pos, d, sz], i) => (
        <motion.svg
          key={i}
          viewBox="0 0 24 24"
          className={`absolute ${pos} hidden text-[#ff9a3c] sm:block`}
          style={{ width: sz as number, height: sz as number }}
          initial={reduce ? false : { opacity: 0, scale: 0 }}
          animate={reduce ? { opacity: 1 } : { opacity: [0, 1, 0.5, 1], scale: [0, 1.2, 0.9, 1], rotate: [0, 90] }}
          transition={{ duration: 1.4, delay: d as number }}
        >
          <path d="M12 0c.6 6.3 5.7 11.4 12 12-6.3.6-11.4 5.7-12 12-.6-6.3-5.7-11.4-12-12C6.3 11.4 11.4 6.3 12 0z" fill="currentColor" />
        </motion.svg>
      ))}
      {/* two people "in the file" */}
      <Cursor label="Sabreen" color="#7c5cff" className="top-[46%] left-[4%] hidden xl:block" path={{ x: [0, 40, 10, 0], y: [0, -30, 20, 0] }} delay={2.2} reduce={reduce} />
      <Cursor label="You 👀" color="#ff5c8a" className="top-[43%] right-[4%] hidden xl:block" path={{ x: [0, -50, -10, 0], y: [0, 25, -25, 0] }} delay={2.6} reduce={reduce} />
    </div>
  );
}

export function Intro() {
  const reduce = useReducedMotion();
  const narrow = useNarrow();
  const [active, setActive] = useState<number | null>(null);
  const roomRef = useRef<HTMLElement>(null);

  // Leaving: as you scroll on, the words drift up, the hand sinks and fades — a soft hand-over to the hero.
  const { scrollYProgress } = useScroll({ target: roomRef, offset: ['start start', 'end start'] });
  const wordsY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const handY = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const handScale = useTransform(scrollYProgress, [0, 1], [1, 0.86]);
  const leaveOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  // A soft glow that follows the pointer around the room.
  const gx = useMotionValue(-999);
  const gy = useMotionValue(-999);
  const glowX = useSpring(gx, { stiffness: 80, damping: 20 });
  const glowY = useSpring(gy, { stiffness: 80, damping: 20 });

  // The button leans towards the pointer a little (magnetic).
  const bx = useMotionValue(0);
  const by = useMotionValue(0);
  const btnX = useSpring(bx, { stiffness: 220, damping: 15 });
  const btnY = useSpring(by, { stiffness: 220, damping: 15 });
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
        y -= narrow ? 12 : 16;
        scale = 1.08;
      } else {
        x += Math.sign(i - active) * (narrow ? 10 : 16);
      }
    }
    return { opacity: 1, rotate, x: `${x}%`, y: `${y}%`, scale };
  };

  return (
    <section
      ref={roomRef}
      id="intro"
      aria-label={`Welcome to ${profile.name}'s portfolio`}
      className="relative flex min-h-[100svh] flex-col items-center justify-between overflow-hidden bg-bg px-6 pt-[11svh] pb-8 text-fg"
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== 'mouse') return;
        const r = e.currentTarget.getBoundingClientRect();
        gx.set(e.clientX - r.left);
        gy.set(e.clientY - r.top);
      }}
    >
      {/* Soft colour in the background and a fine dot grid */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="mesh-blob top-[-25%] left-[-12%] size-[36rem] bg-[#b9b0ff] opacity-50" />
        <div className="mesh-blob right-[-14%] bottom-[-30%] size-[32rem] bg-[#ffc9a3] opacity-45" style={{ animationDelay: '-8s' }} />
        <div className="intro-dots absolute inset-0" />
        <motion.div className="intro-glow" style={{ x: glowX, y: glowY }} />
      </div>

      {/* Little pieces of a designer's desk floating around the words */}
      <motion.div className="pointer-events-none absolute inset-0 z-[5]" style={reduce ? undefined : { opacity: leaveOpacity, y: wordsY }}>
        <Floaties reduce={!!reduce} />
      </motion.div>

      {/* Hello */}
      <motion.div className="relative z-10 flex flex-col items-center text-center" style={reduce ? undefined : { y: wordsY, opacity: leaveOpacity }}>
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
          Open to internships and junior roles
        </motion.p>
        <motion.p
          className="mt-6 font-display text-[clamp(2.6rem,7.5vw,6rem)] leading-[0.95] font-extrabold tracking-[-0.035em]"
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 0.1 }}
        >
          Hi, I'm{' '}
          <span className="relative inline-block">
            <span className="intro-name">{profile.firstName}</span>
            {/* A design-tool selection box around the name */}
            <motion.span
              aria-hidden
              className="intro-select"
              initial={reduce ? false : { opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease, delay: 1.5 }}
            >
              <i className="tl" />
              <i className="tr" />
              <i className="bl" />
              <i className="br" />
              <b>Sabreen.fig</b>
            </motion.span>
          </span>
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
          A <b className="font-semibold text-fg">UI/UX Designer</b> who turns messy problems into apps people <RotatingWord reduce={!!reduce} />.{' '}
          <span className="relative font-hand text-[1.35em] text-accent">
            Pick a card, any card.
            <svg aria-hidden viewBox="0 0 90 80" className="intro-arrow" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <motion.path
                d="M6 8 C 46 4, 76 22, 70 66"
                initial={reduce ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.9, ease, delay: 1.9 }}
              />
              <motion.path
                d="M58 56 L70 68 L80 54"
                initial={reduce ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.3, delay: 2.7 }}
              />
            </svg>
          </span>
        </motion.p>
      </motion.div>

      {/* The hand of cards */}
      <motion.div
        className="intro-hand relative z-10 my-4 w-full flex-1"
        style={reduce ? undefined : { y: handY, scale: handScale, opacity: leaveOpacity }}
        onMouseLeave={() => setActive(null)}
      >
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
              onMouseMove={reduce ? undefined : tilt}
              onMouseLeave={untilt}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              aria-label={`${p.name}, ${p.tag}. Open the case study`}
            >
              <span className="intro-card-float" style={{ animationDelay: `${-i * 0.7}s` }}>
                <span className="intro-card-glare" />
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
      </motion.div>

      {/* In */}
      <motion.div
        className="relative z-10 flex flex-col items-center gap-2"
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease, delay: 1.2 }}
      >
        <motion.button
          type="button"
          onClick={glide}
          style={{ x: btnX, y: btnY }}
          onMouseMove={(e) => {
            if (reduce) return;
            const r = e.currentTarget.getBoundingClientRect();
            bx.set((e.clientX - r.left - r.width / 2) * 0.3);
            by.set((e.clientY - r.top - r.height / 2) * 0.4);
          }}
          onMouseLeave={() => {
            bx.set(0);
            by.set(0);
          }}
          className="intro-cta group inline-flex items-center gap-2 rounded-full bg-fg px-6 py-3 text-sm font-semibold text-bg shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          Step inside
          <svg viewBox="0 0 24 24" className="intro-cta-arrow size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M12 5v14M6 13l6 6 6-6" />
          </svg>
        </motion.button>
      </motion.div>
    </section>
  );
}
