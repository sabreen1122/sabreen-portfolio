import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Copy, Flame, Gamepad2, RotateCcw, Sparkles, Timer, Trophy, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { DoodleLayer, ScribbleUnderline } from '../components/Doodles';
import { Eyebrow } from '../components/SectionHeading';
import { useToast } from '../components/toast-context';
import { useSpotlight } from '../hooks/useSpotlight';

const ease = [0.22, 1, 0.36, 1] as const;
const SECONDS = 20;
const BEST_KEY = 'design-iq-best';

/* ───────────────────────── Questions ───────────────────────── */

interface Option {
  /** Accessible text for the option (also shown when there's no visual). */
  label: string;
  visual?: ReactNode;
}

interface Question {
  topic: string;
  prompt: string;
  options: Option[];
  answer: number;
  explain: string;
  /** Lay options out as visual tiles rather than text rows. */
  tiles?: boolean;
}

function MiniLayout({ offsets }: { offsets: number[] }) {
  return (
    <svg viewBox="0 0 120 80" className="h-auto w-full" aria-hidden>
      <rect x="1" y="1" width="118" height="78" rx="8" fill="var(--bg)" stroke="var(--line)" />
      <rect x={14 + offsets[0]!} y="12" width="46" height="9" rx="3" fill="currentColor" opacity=".85" />
      <rect x={14 + offsets[1]!} y="28" width="88" height="5" rx="2.5" fill="currentColor" opacity=".3" />
      <rect x={14 + offsets[2]!} y="38" width="70" height="5" rx="2.5" fill="currentColor" opacity=".3" />
      <rect x={14 + offsets[3]!} y="54" width="38" height="14" rx="7" fill="var(--accent)" />
    </svg>
  );
}

const QUESTIONS: Question[] = [
  {
    topic: 'UX laws',
    prompt: 'Big buttons that sit close to your thumb are faster to hit. Which law is that?',
    options: [{ label: "Fitts's law" }, { label: "Hick's law" }, { label: "Jakob's law" }, { label: "Miller's law" }],
    answer: 0,
    explain: "Fitts's law: the time to reach a target depends on its size and distance. Bigger and closer is faster.",
  },
  {
    topic: 'Contrast',
    prompt: 'Which button is the easiest to read?',
    tiles: true,
    options: [
      { label: 'Light grey text on a white button', visual: <span className="inline-flex h-11 items-center rounded-full border border-[#e5e7eb] bg-white px-5 font-semibold text-[#c9ccd3]">Continue</span> },
      { label: 'White text on a dark navy button', visual: <span className="inline-flex h-11 items-center rounded-full bg-[#10162e] px-5 font-semibold text-white">Continue</span> },
      { label: 'Yellow text on a white button', visual: <span className="inline-flex h-11 items-center rounded-full border border-[#e5e7eb] bg-white px-5 font-semibold text-[#ffd84d]">Continue</span> },
      { label: 'Pink text on a lilac button', visual: <span className="inline-flex h-11 items-center rounded-full bg-[#c8b6ff] px-5 font-semibold text-[#e7a3c7]">Continue</span> },
    ],
    answer: 1,
    explain: 'White on dark navy has a very high contrast ratio. The others fall well below the WCAG minimum of 4.5:1.',
  },
  {
    topic: 'Colour',
    prompt: 'Which pair of colours is complementary (opposite on the colour wheel)?',
    tiles: true,
    options: [
      { label: 'Blue and purple', visual: <Swatches a="#2f6bff" b="#7b3fe4" /> },
      { label: 'Red and pink', visual: <Swatches a="#e5322d" b="#ff7aa8" /> },
      { label: 'Blue and orange', visual: <Swatches a="#2f6bff" b="#ff8a1f" /> },
      { label: 'Green and teal', visual: <Swatches a="#22c55e" b="#14b8a6" /> },
    ],
    answer: 2,
    explain: 'Blue and orange sit opposite each other on the colour wheel, so each makes the other pop. The rest are neighbours (analogous).',
  },
  {
    topic: 'Layout',
    prompt: 'Only one of these cards is properly aligned. Which one?',
    tiles: true,
    options: [
      { label: 'Card A: title, text and button slightly out of line', visual: <MiniLayout offsets={[0, 6, 0, 3]} /> },
      { label: 'Card B: title indented more than the text', visual: <MiniLayout offsets={[8, 0, 0, 8]} /> },
      { label: 'Card C: everything on one left edge', visual: <MiniLayout offsets={[0, 0, 0, 0]} /> },
      { label: 'Card D: text lines staggered', visual: <MiniLayout offsets={[0, 4, 9, 0]} /> },
    ],
    answer: 2,
    explain: 'Card C keeps every element on one left edge. Shared edges make a layout feel calm and deliberate; tiny offsets look like mistakes.',
  },
  {
    topic: 'Mobile',
    prompt: "What's the minimum touch target Apple recommends for a tappable element?",
    options: [{ label: '24 × 24 pt' }, { label: '32 × 32 pt' }, { label: '44 × 44 pt' }, { label: '64 × 64 pt' }],
    answer: 2,
    explain: "Apple's Human Interface Guidelines recommend at least 44 × 44 points, so a fingertip can hit it reliably.",
  },
  {
    topic: 'Typography',
    prompt: 'Which of these is a serif typeface?',
    tiles: true,
    options: [
      { label: 'A geometric sans-serif', visual: <Specimen family="ui-sans-serif, system-ui, sans-serif" /> },
      { label: 'A monospaced face', visual: <Specimen family="ui-monospace, 'SFMono-Regular', Menlo, monospace" /> },
      { label: 'A serif face', visual: <Specimen family="Georgia, 'Times New Roman', serif" /> },
      { label: 'A rounded display face', visual: <Specimen family="'Bricolage Grotesque', system-ui, sans-serif" weight={800} /> },
    ],
    answer: 2,
    explain: 'Serifs are the small strokes at the ends of letters, like in Georgia. They are common in long-form reading and editorial design.',
  },
  {
    topic: 'Accessibility',
    prompt: 'WCAG AA: what is the minimum contrast ratio for normal body text?',
    options: [{ label: '2 : 1' }, { label: '3 : 1' }, { label: '4.5 : 1' }, { label: '7 : 1' }],
    answer: 2,
    explain: '4.5 : 1 for normal text (3 : 1 for large text). 7 : 1 is the stricter AAA level.',
  },
  {
    topic: 'UX laws',
    prompt: "Hick's law says that adding more choices to a menu will…",
    options: [
      { label: 'Make people decide faster' },
      { label: 'Make people take longer to decide' },
      { label: 'Have no effect on decisions' },
      { label: 'Make the menu easier to remember' },
    ],
    answer: 1,
    explain: "Hick's law: decision time grows with the number and complexity of choices. Fewer, clearer options help people act.",
  },
];

function Swatches({ a, b }: { a: string; b: string }) {
  return (
    <span className="flex">
      <span className="size-11 rounded-full ring-4 ring-raised" style={{ background: a }} />
      <span className="-ml-3 size-11 rounded-full ring-4 ring-raised" style={{ background: b }} />
    </span>
  );
}

function Specimen({ family, weight = 400 }: { family: string; weight?: number }) {
  return (
    <span className="text-4xl leading-none" style={{ fontFamily: family, fontWeight: weight }}>
      Rag
    </span>
  );
}

/* ───────────────────────── Bits ───────────────────────── */

const TOPIC_EMOJI: Record<string, string> = {
  'UX laws': '🧠',
  Contrast: '🌗',
  Colour: '🎨',
  Layout: '📐',
  Mobile: '📱',
  Typography: '🔤',
  Accessibility: '♿',
};
const YAY = ['Nailed it!', 'Pixel perfect!', "Chef's kiss!", "You've got the eye!", 'Smooth move!', 'Design genius!'];
const OOPS = ['Oops!', 'So close!', 'Plot twist!', 'Not this time!'];
const BURST = ['🎉', '✨', '⭐', '💜', '🎨', '🌟', '💫', '🥳'];

type Mood = 'idle' | 'happy' | 'sad' | 'panic' | 'party';

/** "Pixel", the quiz mascot: a doodled little designer that reacts to your answers. */
function Mascot({ mood, size = 64 }: { mood: Mood; size?: number }) {
  const reduce = useReducedMotion();
  const body = mood === 'sad' ? '#a5b4fc' : mood === 'panic' ? '#fdba74' : '#8b7bff';
  const bounce =
    reduce
      ? undefined
      : mood === 'happy' || mood === 'party'
        ? { y: [0, -14, 0, -8, 0], rotate: [0, -6, 6, 0] }
        : mood === 'sad'
          ? { y: [0, 3, 0], rotate: [0, -3, 0] }
          : mood === 'panic'
            ? { x: [0, -3, 3, -3, 3, 0] }
            : { y: [0, -4, 0] };
  return (
    <motion.svg
      aria-hidden
      viewBox="0 0 80 80"
      width={size}
      height={size}
      animate={bounce}
      transition={{ duration: mood === 'idle' ? 2.6 : 0.9, repeat: mood === 'idle' || mood === 'party' ? Infinity : 0, ease: 'easeInOut' }}
      className="shrink-0 overflow-visible drop-shadow-[0_8px_14px_rgb(108_76_241/0.35)]"
    >
      {/* pencil antenna */}
      <path d="M52 14 L60 4 L64 8 L56 18 Z" fill="#f0a23b" stroke="#10162e" strokeWidth="2" strokeLinejoin="round" />
      <path d="M60 4 L64 8 L66 2 Z" fill="#10162e" />
      <path d="M50 18 C 52 16, 54 16, 56 18" stroke="#10162e" strokeWidth="2" fill="none" />
      {/* body */}
      <path
        d="M14 30 C 12 18, 24 14, 40 14 C 58 14, 68 20, 66 34 L 66 54 C 66 66, 56 70, 40 70 C 22 70, 14 64, 14 52 Z"
        fill={body}
        stroke="#10162e"
        strokeWidth="2.5"
        style={{ transition: 'fill .4s' }}
      />
      {/* cheeks */}
      <circle cx="24" cy="48" r="4" fill="#ff9ec7" opacity=".8" />
      <circle cx="56" cy="48" r="4" fill="#ff9ec7" opacity=".8" />
      {/* eyes */}
      {mood === 'happy' || mood === 'party' ? (
        <>
          <path d="M26 38 Q 30 32, 34 38" stroke="#10162e" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M46 38 Q 50 32, 54 38" stroke="#10162e" strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      ) : mood === 'sad' ? (
        <>
          <path d="M26 36 L34 39" stroke="#10162e" strokeWidth="3" strokeLinecap="round" />
          <path d="M54 36 L46 39" stroke="#10162e" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : (
        <motion.g
          animate={reduce ? undefined : { scaleY: [1, 1, 0.1, 1, 1] }}
          transition={{ duration: 3.2, repeat: Infinity, times: [0, 0.45, 0.5, 0.55, 1] }}
          style={{ transformOrigin: '40px 38px' }}
        >
          <circle cx="30" cy="38" r={mood === 'panic' ? 5.5 : 4.5} fill="#fff" stroke="#10162e" strokeWidth="2" />
          <circle cx="50" cy="38" r={mood === 'panic' ? 5.5 : 4.5} fill="#fff" stroke="#10162e" strokeWidth="2" />
          <circle cx="31" cy="39" r="2" fill="#10162e" />
          <circle cx="51" cy="39" r="2" fill="#10162e" />
        </motion.g>
      )}
      {/* mouth */}
      {mood === 'happy' || mood === 'party' ? (
        <path d="M30 50 Q 40 62, 50 50 Z" fill="#10162e" />
      ) : mood === 'sad' ? (
        <path d="M32 56 Q 40 49, 48 56" stroke="#10162e" strokeWidth="3" fill="none" strokeLinecap="round" />
      ) : mood === 'panic' ? (
        <ellipse cx="40" cy="54" rx="5" ry="6" fill="#10162e" />
      ) : (
        <path d="M33 52 Q 40 57, 47 52" stroke="#10162e" strokeWidth="3" fill="none" strokeLinecap="round" />
      )}
      {mood === 'sad' ? <path d="M58 30 C 60 34, 62 36, 60 38 C 58 40, 56 36, 58 30 Z" fill="#60a5fa" /> : null}
      {mood === 'panic' ? <path d="M66 22 l4 -6 M70 28 l6 -2" stroke="#10162e" strokeWidth="2" strokeLinecap="round" /> : null}
    </motion.svg>
  );
}

/** Speech bubble next to the mascot. */
function Bubble({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, x: -6 }}
      animate={{ opacity: 1, scale: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ type: 'spring', stiffness: 380, damping: 22 }}
      className="relative rounded-2xl rounded-bl-sm border-2 border-fg/80 bg-raised px-3.5 py-2 text-sm font-semibold shadow-[3px_3px_0_0_var(--fg)]"
    >
      {children}
    </motion.div>
  );
}

/** Emojis that fly out from a point (used on correct answers). */
function EmojiBurst({ seed }: { seed: number }) {
  const rand = seeded(seed + 11);
  const bits = Array.from({ length: 10 }, (_, i) => ({
    e: BURST[(seed + i) % BURST.length],
    x: Math.cos((i / 10) * Math.PI * 2) * (70 + rand() * 50),
    y: Math.sin((i / 10) * Math.PI * 2) * (50 + rand() * 40) - 30,
    r: rand() * 90 - 45,
  }));
  return (
    <span aria-hidden className="pointer-events-none absolute top-1/2 left-1/2 z-30">
      {bits.map((b, i) => (
        <motion.span
          key={i}
          className="absolute -translate-x-1/2 -translate-y-1/2 text-2xl"
          initial={{ x: 0, y: 0, scale: 0.3, opacity: 1 }}
          animate={{ x: b.x, y: b.y, scale: 1.1, opacity: 0, rotate: b.r }}
          transition={{ duration: 1.1, ease: [0.2, 0.8, 0.3, 1] }}
        >
          {b.e}
        </motion.span>
      ))}
    </span>
  );
}

function rankFor(correct: number) {
  if (correct === QUESTIONS.length) return { title: 'Design wizard', emoji: '🧙‍♀️', line: 'Flawless. We should definitely talk.' };
  if (correct >= 6) return { title: 'Pixel perfectionist', emoji: '🎯', line: 'A sharp design eye — nicely done.' };
  if (correct >= 4) return { title: 'Rising designer', emoji: '🌱', line: 'Solid instincts. A few laws to brush up on.' };
  return { title: 'Curious explorer', emoji: '🧭', line: 'Every designer starts here. Try again?' };
}

function readBest(): number {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function TimerRing({ left }: { left: number }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  const danger = left <= 5;
  return (
    <div className={`relative grid size-12 place-items-center ${danger ? 'text-rose-500' : 'text-accent'}`} aria-hidden>
      <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90">
        <circle cx="22" cy="22" r={r} fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="4" />
        <circle
          cx="22"
          cy="22"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - left / SECONDS)}
          style={{ transition: 'stroke-dashoffset 1s linear' }}
        />
      </svg>
      <span className="font-display text-sm font-extrabold tabular-nums">{left}</span>
    </div>
  );
}

/** Small seeded random generator, so the confetti is the same burst every time. */
function seeded(seed: number) {
  let t = seed;
  return () => {
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const CONFETTI = (() => {
  const rand = seeded(7);
  return Array.from({ length: 46 }, (_, i) => ({
    id: i,
    x: (rand() - 0.5) * 680,
    y: -120 - rand() * 320,
    r: rand() * 540 - 270,
    s: 0.6 + rand() * 0.8,
    c: ['#8b7bff', '#e0579f', '#f0a23b', '#10b981', '#3b82f6'][i % 5],
    d: rand() * 0.25,
    round: i % 3 === 0,
  }));
})();

function Confetti() {
  const pieces = CONFETTI;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 z-20 flex justify-center">
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          className={`absolute h-3 w-2 ${p.round ? 'rounded-full' : 'rounded-[2px]'}`}
          style={{ background: p.c }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: p.s }}
          animate={{ x: p.x, y: [0, p.y, p.y + 520], opacity: [1, 1, 0], rotate: p.r }}
          transition={{ duration: 2.4, delay: p.d, ease: [0.2, 0.7, 0.4, 1] }}
        />
      ))}
    </div>
  );
}

/* ───────────────────────── Game ───────────────────────── */

type Phase = 'intro' | 'playing' | 'done';

export function Quiz() {
  const reduce = useReducedMotion();
  const toast = useToast();
  const onMove = useSpotlight<HTMLDivElement>();
  const [phase, setPhase] = useState<Phase>('intro');
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [left, setLeft] = useState(SECONDS);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [best, setBest] = useState(readBest);
  const [lastGain, setLastGain] = useState(0);
  const [newBest, setNewBest] = useState(false);
  const nextRef = useRef<HTMLButtonElement>(null);
  const startRef = useRef<HTMLButtonElement>(null);

  const q = QUESTIONS[index]!;
  const answered = picked !== null || timedOut;

  const start = () => {
    setPhase('playing');
    setIndex(0);
    setPicked(null);
    setTimedOut(false);
    setLeft(SECONDS);
    setScore(0);
    setCorrect(0);
    setStreak(0);
    setBestStreak(0);
    setLastGain(0);
  };

  // Countdown while a question is open; at zero the question times out.
  useEffect(() => {
    if (phase !== 'playing' || answered || left <= 0) return;
    const t = window.setTimeout(() => {
      if (left - 1 <= 0) {
        setLeft(0);
        setTimedOut(true);
        setStreak(0);
        setLastGain(0);
      } else {
        setLeft(left - 1);
      }
    }, 1000);
    return () => window.clearTimeout(t);
  }, [phase, answered, left]);

  const choose = useCallback(
    (i: number) => {
      if (phase !== 'playing' || answered) return;
      setPicked(i);
      if (i === q.answer) {
        const gain = 100 + Math.round((left / SECONDS) * 50) + Math.min(streak, 4) * 10;
        setScore((s) => s + gain);
        setLastGain(gain);
        setCorrect((c) => c + 1);
        setStreak((s) => {
          const n = s + 1;
          setBestStreak((b) => Math.max(b, n));
          return n;
        });
      } else {
        setStreak(0);
        setLastGain(0);
      }
    },
    [phase, answered, q.answer, left, streak],
  );

  const next = useCallback(() => {
    if (index + 1 >= QUESTIONS.length) {
      setPhase('done');
      // Save a new best score as the round ends.
      const improved = score > best;
      setNewBest(improved);
      if (improved) {
        setBest(score);
        try {
          localStorage.setItem(BEST_KEY, String(score));
        } catch {
          /* storage unavailable */
        }
      }
      return;
    }
    setIndex((i) => i + 1);
    setPicked(null);
    setTimedOut(false);
    setLeft(SECONDS);
  }, [index, score, best]);

  // Move focus to "Next" once answered, so keyboard players can just press Enter.
  useEffect(() => {
    if (answered) nextRef.current?.focus({ preventScroll: true });
  }, [answered]);

  // Number keys 1–4 answer while playing.
  useEffect(() => {
    if (phase !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea')) return;
      const n = Number(e.key);
      if (n >= 1 && n <= q.options.length && !answered) {
        const box = document.getElementById('play')?.getBoundingClientRect();
        if (box && box.top < window.innerHeight && box.bottom > 0) choose(n - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, q.options.length, answered, choose]);

  const share = async () => {
    const text = `I scored ${score} on Sabreen's Design IQ quiz (${correct}/${QUESTIONS.length}). Can you beat it? ${window.location.origin}/#play`;
    try {
      await navigator.clipboard.writeText(text);
      toast.show({ kind: 'success', title: 'Copied to clipboard', description: 'Paste it anywhere to challenge a friend.' });
    } catch {
      toast.show({ kind: 'error', title: "Couldn't copy", description: text });
    }
  };

  const rank = rankFor(correct);
  const gotIt = picked === q.answer;
  const status = answered ? (timedOut && picked === null ? "Time's up! ⏰" : gotIt ? `${YAY[index % YAY.length]} 🎉` : `${OOPS[index % OOPS.length]} 😅`) : '';
  const mood: Mood = phase === 'done' ? (correct >= 6 ? 'party' : correct >= 4 ? 'happy' : 'sad') : !answered ? (left <= 5 ? 'panic' : 'idle') : gotIt ? 'happy' : 'sad';
  const mascotLine = !answered
    ? left <= 5
      ? 'Hurry, hurry! 😱'
      : index === 0
        ? 'Take your time… but not too much 👀'
        : streak >= 2
          ? `On fire! ${streak} in a row 🔥`
          : 'Hmm, which one? 🤔'
    : gotIt
      ? 'Woohoo! 🙌'
      : 'We learn by doing! 💪';

  return (
    <section id="play" aria-labelledby="play-title" className="relative px-2 py-8 sm:px-4 md:py-14">
      {/* The Play "arcade": a bright candy-gradient stage so the game stands out. */}
      <div className="play-stage relative overflow-hidden rounded-[2.5rem] py-20 text-white md:rounded-[3.5rem] md:py-28">
      <div aria-hidden className="play-confetti pointer-events-none absolute inset-0" />
      <div aria-hidden className="aurora pointer-events-none absolute -top-24 -left-24 size-[26rem] rounded-full bg-white/20 blur-[80px]" />
      <div aria-hidden className="aurora pointer-events-none absolute -right-24 -bottom-24 size-[24rem] rounded-full bg-[#ffd166]/30 blur-[80px]" style={{ animationDelay: '-6s' }} />

      <DoodleLayer
        className="!opacity-90"
        items={[
          { kind: 'squiggle', className: 'top-20 left-[4%] w-32 hidden md:block', color: '#ffffff' },
          { kind: 'star', className: 'top-[16%] right-[16%] w-10', color: '#ffe680', delay: 1 },
          { kind: 'spiral', className: 'bottom-[30%] left-[8%] w-12 hidden lg:block', color: '#ffffff', delay: 2 },
          { kind: 'heart', className: 'bottom-[10%] right-[6%] w-10', color: '#ffe680', delay: 1.5 },
          { kind: 'zigzag', className: 'bottom-[6%] left-[24%] w-24 hidden md:block', color: '#7ee0c3', delay: 0.5 },
          { kind: 'sparkle', className: 'top-[42%] right-[3%] w-9', color: '#ffffff', delay: 2.5 },
          { kind: 'bulb', className: 'top-[60%] left-[3%] w-10 hidden md:block', color: '#ffe680', delay: 1.2 },
          { kind: 'smile', className: 'top-[8%] right-[5%] w-11 hidden md:block', color: '#ffffff', delay: 0.8 },
        ]}
      />
      {/* Floating emojis */}
      {!reduce ? (
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden select-none md:block">
          {[
            { e: '🎨', c: 'left-[9%] top-[40%] text-4xl', d: 0 },
            { e: '✏️', c: 'right-[10%] top-[52%] text-3xl', d: 1.2 },
            { e: '🧠', c: 'left-[18%] top-[70%] text-3xl', d: 0.6 },
            { e: '💡', c: 'right-[20%] top-[78%] text-4xl', d: 1.8 },
            { e: '🎯', c: 'right-[26%] top-[14%] text-2xl', d: 2.4 },
          ].map((x) => (
            <motion.span
              key={x.e}
              className={`absolute ${x.c}`}
              animate={{ y: [0, -16, 0], rotate: [-6, 8, -6] }}
              transition={{ duration: 5 + x.d, repeat: Infinity, ease: 'easeInOut', delay: x.d }}
            >
              {x.e}
            </motion.span>
          ))}
        </div>
      ) : null}
      {/* Floating shapes */}
      {!reduce ? (
        <div aria-hidden className="pointer-events-none absolute inset-0">
          {[
            { c: 'left-[6%] top-[22%] size-10 rounded-xl bg-white/25', d: 0 },
            { c: 'right-[8%] top-[30%] size-14 rounded-full border-4 border-white/40', d: 1 },
            { c: 'left-[12%] bottom-[18%] size-8 rotate-45 bg-[#ffe680]/50', d: 2 },
            { c: 'right-[14%] bottom-[22%] size-6 rounded-full bg-[#7ee0c3]/60', d: 1.5 },
          ].map((s) => (
            <motion.span
              key={s.c}
              className={`absolute ${s.c}`}
              animate={{ y: [0, -18, 0], rotate: [0, 20, 0] }}
              transition={{ duration: 6 + s.d, repeat: Infinity, ease: 'easeInOut', delay: s.d }}
            />
          ))}
        </div>
      ) : null}

      <div className="relative container-page">
        <header className="mx-auto mb-10 max-w-2xl text-center md:mb-14">
          <Eyebrow>06 · Play</Eyebrow>
          <h2 id="play-title" className="text-h2 font-bold text-white drop-shadow-[0_4px_20px_rgb(16_22_46/0.25)]">
            How sharp is your{' '}
            <span className="relative inline-block">
              <span className="text-[#ffe680]">design eye?</span>
              <ScribbleUnderline color="#ffffff" />
            </span>{' '}
            <span aria-hidden>👀</span>
          </h2>
          <p className="mt-4 text-lg text-white/85">Eight quick questions on UX laws, colour, type and layout. Beat the clock for bonus points.</p>
        </header>

        <div className="relative mx-auto max-w-3xl">
          {/* Stickers on the game card */}
          <motion.span
            aria-hidden
            className="absolute -top-7 -left-3 z-20 rounded-2xl bg-[#ffe680] px-4 py-1.5 font-hand text-3xl leading-none text-ink shadow-[4px_4px_0_0_#10162e] sm:-left-8"
            initial={{ rotate: -8 }}
            animate={reduce ? undefined : { rotate: [-8, -3, -8], y: [0, -6, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            Let&apos;s play! 🎮
          </motion.span>
          <span aria-hidden className="absolute -right-2 -bottom-9 z-20 hidden rotate-3 font-hand text-2xl leading-none text-white sm:-right-6 sm:block">
            psst… can you beat Pixel? 😉
          </span>
        <div
          onPointerMove={onMove}
          className="contact-glow spotlight relative overflow-hidden rounded-[2rem] border border-white/40 bg-raised text-fg shadow-[0_40px_90px_-30px_rgb(16_22_46/0.6)]"
        >
          {phase === 'done' && correct >= 6 && !reduce ? <Confetti key={score} /> : null}

          <AnimatePresence mode="wait">
            {/* ── Intro ── */}
            {phase === 'intro' ? (
              <motion.div
                key="intro"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.45, ease }}
                className="relative z-[2] flex flex-col items-center px-6 py-14 text-center sm:px-12 sm:py-16"
              >
                <div className="relative grid size-36 place-items-center">
                  {/* emoji orbit */}
                  {!reduce ? (
                    <motion.div aria-hidden className="absolute inset-0" animate={{ rotate: 360 }} transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}>
                      {['🎨', '✏️', '💡', '🎯', '📐'].map((e, i) => (
                        <span
                          key={e}
                          className="absolute top-1/2 left-1/2 text-xl"
                          style={{ transform: `rotate(${i * 72}deg) translateY(-72px) rotate(${-i * 72}deg)`, marginLeft: -10, marginTop: -12 }}
                        >
                          {e}
                        </span>
                      ))}
                    </motion.div>
                  ) : null}
                  <Mascot mood="idle" size={86} />
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <Gamepad2 className="size-6 text-accent" aria-hidden />
                  <p className="font-display text-[clamp(2rem,1.4rem+3vw,3.25rem)] leading-none font-extrabold">
                    Design <span className="text-shimmer">IQ</span>
                  </p>
                </div>
                <p className="mt-3 text-muted">Hi, I&apos;m Pixel 👋 Let&apos;s see what you&apos;ve got!</p>
                <ul className="mt-8 grid w-full max-w-md grid-cols-3 gap-3">
                  {[
                    { k: String(QUESTIONS.length), v: 'questions' },
                    { k: `${SECONDS}s`, v: 'per question' },
                    { k: best ? String(best) : '—', v: 'your best' },
                  ].map((s) => (
                    <li key={s.v} className="rounded-2xl border border-line bg-bg px-3 py-4">
                      <span className="block font-display text-2xl font-extrabold">{s.k}</span>
                      <span className="text-sm text-muted">{s.v}</span>
                    </li>
                  ))}
                </ul>
                <button ref={startRef} type="button" onClick={start} className="btn btn-glow mt-9 bg-fg px-8 text-bg">
                  Start the challenge
                  <ArrowRight className="size-4" aria-hidden />
                </button>
                <p className="mt-4 text-sm text-muted">Tip: press 1–4 to answer, Enter to continue.</p>
              </motion.div>
            ) : null}

            {/* ── Playing ── */}
            {phase === 'playing' ? (
              <motion.div
                key={`q-${index}`}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.4, ease }}
                className="relative z-[2] p-5 sm:p-9"
              >
                {/* HUD */}
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-bold tracking-wide text-accent uppercase">
                    <span aria-hidden className="text-sm">{TOPIC_EMOJI[q.topic] ?? '✨'}</span>
                    {q.topic}
                  </span>
                  <span className="text-sm font-semibold text-muted tabular-nums">
                    {index + 1} / {QUESTIONS.length}
                  </span>
                  <div className="ml-auto flex items-center gap-3">
                    <AnimatePresence>
                      {streak >= 2 ? (
                        <motion.span
                          key={streak}
                          initial={{ scale: 0.4, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.4, opacity: 0 }}
                          className="inline-flex items-center gap-1 rounded-full bg-orange-500/15 px-2.5 py-1 text-sm font-bold text-orange-600 dark:text-orange-400"
                        >
                          <Flame className="size-4" aria-hidden /> ×{streak}
                        </motion.span>
                      ) : null}
                    </AnimatePresence>
                    <span className="font-display text-lg font-extrabold tabular-nums">
                      {score}
                      <span className="ml-1 text-xs font-semibold text-muted">pts</span>
                    </span>
                    <TimerRing left={left} />
                  </div>
                </div>

                {/* Progress */}
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-accent via-[#e0579f] to-warm"
                    initial={false}
                    animate={{ width: `${((index + (answered ? 1 : 0)) / QUESTIONS.length) * 100}%` }}
                    transition={{ duration: 0.5, ease }}
                  />
                </div>

                {/* Mascot + speech bubble */}
                <div className="mt-6 flex items-end gap-3">
                  <Mascot mood={mood} size={52} />
                  <div className="pb-2">
                    <AnimatePresence mode="wait">
                      <Bubble key={mascotLine}>{mascotLine}</Bubble>
                    </AnimatePresence>
                  </div>
                </div>

                <h3 className="mt-5 font-display text-[clamp(1.25rem,1.05rem+1vw,1.75rem)] leading-snug font-bold">{q.prompt}</h3>

                <ul className={`mt-6 grid gap-3 ${q.tiles ? 'grid-cols-2' : 'sm:grid-cols-2'}`} aria-label="Answers">
                  {q.options.map((o, i) => {
                    const isRight = answered && i === q.answer;
                    const isWrong = answered && picked === i && i !== q.answer;
                    const dim = answered && !isRight && !isWrong;
                    return (
                      <li key={o.label}>
                        <motion.button
                          type="button"
                          onClick={() => choose(i)}
                          disabled={answered}
                          aria-label={`${i + 1}. ${o.label}`}
                          aria-pressed={picked === i}
                          initial={{ opacity: 0, y: 12 }}
                          animate={isWrong && !reduce ? { opacity: 1, y: 0, x: [0, -8, 8, -5, 5, 0] } : { opacity: dim ? 0.45 : 1, y: 0, x: 0 }}
                          transition={{ duration: isWrong ? 0.45 : 0.35, delay: answered ? 0 : i * 0.05 }}
                          whileHover={answered ? undefined : { y: -3 }}
                          whileTap={answered ? undefined : { scale: 0.97 }}
                          className={`group relative flex w-full items-center gap-3 rounded-2xl border-2 bg-bg text-left font-medium transition-[border-color,box-shadow,background-color] duration-300 disabled:cursor-default ${
                            q.tiles ? 'min-h-32 flex-col justify-center p-4 pt-10 sm:pt-4' : 'min-h-16 px-4 py-3'
                          } ${
                            isRight
                              ? 'border-emerald-500 bg-emerald-500/10 shadow-[0_0_0_4px_rgb(16_185_129/0.15),0_0_30px_-4px_rgb(16_185_129/0.6)]'
                              : isWrong
                                ? 'border-rose-500 bg-rose-500/10'
                                : 'border-line hover:border-accent hover:shadow-[0_10px_30px_-12px] hover:shadow-accent/60'
                          }`}
                        >
                          <span
                            className={`grid size-7 shrink-0 place-items-center rounded-lg text-xs font-bold ${
                              q.tiles ? 'absolute top-2.5 left-2.5' : ''
                            } ${isRight ? 'bg-emerald-500 text-white' : isWrong ? 'bg-rose-500 text-white' : 'bg-accent-soft text-accent'}`}
                            aria-hidden
                          >
                            {isRight ? <Check className="size-4" /> : isWrong ? <X className="size-4" /> : i + 1}
                          </span>
                          {o.visual ? <span className="grid w-full place-items-center px-2 text-fg">{o.visual}</span> : <span>{o.label}</span>}
                          {isRight && gotIt && !reduce ? <EmojiBurst seed={index} /> : null}
                          {isWrong ? (
                            <motion.span
                              aria-hidden
                              className="absolute -top-3 -right-2 text-2xl"
                              initial={{ scale: 0, rotate: -40 }}
                              animate={{ scale: 1, rotate: 0 }}
                              transition={{ type: 'spring', stiffness: 400, damping: 12 }}
                            >
                              🙈
                            </motion.span>
                          ) : null}
                        </motion.button>
                      </li>
                    );
                  })}
                </ul>

                {/* Feedback */}
                <div aria-live="polite" className="min-h-0">
                  <AnimatePresence>
                    {answered ? (
                      <motion.div
                        initial={{ opacity: 0, y: 10, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: 'auto' }}
                        transition={{ duration: 0.4, ease }}
                        className="overflow-hidden"
                      >
                        <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-line bg-bg p-4 sm:flex-row sm:items-center sm:p-5">
                          <div className="flex-1">
                            <p
                              className={`flex items-center gap-2 font-display text-lg font-bold ${
                                picked === q.answer ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                              }`}
                            >
                              {gotIt ? <Sparkles className="size-5" aria-hidden /> : <Timer className="size-5" aria-hidden />}
                              {status}
                              {lastGain ? <span className="ml-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-sm">+{lastGain}</span> : null}
                            </p>
                            <p className="mt-1 text-muted">{q.explain}</p>
                          </div>
                          <button ref={nextRef} type="button" onClick={next} className="btn btn-glow shrink-0 bg-fg text-bg">
                            {index + 1 >= QUESTIONS.length ? 'See my score' : 'Next question'}
                            <ArrowRight className="size-4" aria-hidden />
                          </button>
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              </motion.div>
            ) : null}

            {/* ── Results ── */}
            {phase === 'done' ? (
              <motion.div
                key="done"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease }}
                className="relative z-[2] flex flex-col items-center px-6 py-12 text-center sm:px-12 sm:py-14"
              >
                {!reduce ? (
                  <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
                    {['🎉', '✨', '🎨', '⭐', '💜', rank.emoji, '🥳', '💫', '🖌️', '🌟', '🎯', '✏️'].map((e, i) => (
                      <motion.span
                        key={`${e}-${i}`}
                        className="absolute -top-10 text-2xl"
                        style={{ left: `${6 + i * 8}%` }}
                        animate={{ y: ['0%', '1400%'], rotate: [0, i % 2 ? 200 : -200] }}
                        transition={{ duration: 5 + (i % 4), repeat: Infinity, delay: i * 0.45, ease: 'linear' }}
                      >
                        {e}
                      </motion.span>
                    ))}
                  </div>
                ) : null}
                <div className="flex items-end gap-1">
                  <Mascot mood={mood} size={72} />
                  <motion.span
                    className="text-6xl"
                    initial={{ scale: 0, rotate: -30 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 12, delay: 0.15 }}
                    aria-hidden
                  >
                    {rank.emoji}
                  </motion.span>
                </div>
                <p className="mt-4 text-sm font-semibold tracking-[0.14em] text-muted uppercase">Your rank</p>
                <p className="text-shimmer font-display text-[clamp(2rem,1.4rem+3vw,3.25rem)] leading-tight font-extrabold">{rank.title}</p>
                <p className="mt-2 text-lg text-muted">{rank.line}</p>

                <ul className="mt-8 grid w-full max-w-lg grid-cols-3 gap-3">
                  {[
                    { k: String(score), v: 'points', icon: <Trophy className="size-4 text-warm" aria-hidden /> },
                    { k: `${correct}/${QUESTIONS.length}`, v: 'correct', icon: <Check className="size-4 text-emerald-500" aria-hidden /> },
                    { k: String(bestStreak), v: 'best streak', icon: <Flame className="size-4 text-orange-500" aria-hidden /> },
                  ].map((s, i) => (
                    <motion.li
                      key={s.v}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + i * 0.1 }}
                      className="rounded-2xl border border-line bg-bg px-3 py-4"
                    >
                      <span className="flex items-center justify-center gap-1.5 font-display text-2xl font-extrabold tabular-nums">
                        {s.icon}
                        {s.k}
                      </span>
                      <span className="text-sm text-muted">{s.v}</span>
                    </motion.li>
                  ))}
                </ul>
                {newBest ? (
                  <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-warm/15 px-3 py-1 text-sm font-semibold text-[#b86e00] dark:text-warm">
                    <Sparkles className="size-4" aria-hidden /> New personal best!
                  </p>
                ) : (
                  <p className="mt-4 text-sm text-muted">Your best: {best}</p>
                )}

                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <button type="button" onClick={start} className="btn btn-glow bg-fg text-bg">
                    <RotateCcw className="size-4" aria-hidden /> Play again
                  </button>
                  <button type="button" onClick={share} className="btn border border-line">
                    <Copy className="size-4" aria-hidden /> Challenge a friend
                  </button>
                  <a href="#contact" className="btn border border-line">
                    Let&apos;s talk design <ArrowRight className="size-4" aria-hidden />
                  </a>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
        </div>
      </div>
      </div>
    </section>
  );
}
