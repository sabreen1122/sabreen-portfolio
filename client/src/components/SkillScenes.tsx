import { motion, useReducedMotion } from 'framer-motion';
import { Doodle, type DoodleKind } from './Doodles';

const VIEW = { once: false, margin: '0px 0px -10% 0px' } as const;

/** Doodles that ride along the path: position in %, size, colour, and a handwritten note. */
const STOPS: { kind: DoodleKind; x: number; y: number; w: string; color: string; note?: string; noteSide?: 'top' | 'bottom'; mobile?: boolean; noteDesktopOnly?: boolean }[] = [
  { kind: 'bulb', x: 4, y: 38, w: 'w-14', color: '#f0a23b', note: 'big ideas', noteSide: 'bottom', mobile: true },
  { kind: 'heart', x: 17, y: 18, w: 'w-12', color: '#e0579f', note: 'empathy first', noteSide: 'top' },
  { kind: 'pencil', x: 30, y: 52, w: 'w-14', color: '#6c4cf1', note: 'sketch it', noteSide: 'bottom', mobile: true },
  { kind: 'star', x: 44, y: 16, w: 'w-12', color: '#f0a23b' },
  { kind: 'cursor', x: 56, y: 48, w: 'w-11', color: '#10b981', note: 'click, test, repeat', noteSide: 'bottom', mobile: true, noteDesktopOnly: true },
  { kind: 'spiral', x: 69, y: 14, w: 'w-14', color: '#8b7bff', note: 'iterate', noteSide: 'top' },
  { kind: 'smile', x: 82, y: 46, w: 'w-14', color: '#e0579f', note: 'happy users!', noteSide: 'bottom', mobile: true },
  { kind: 'sparkle', x: 93, y: 16, w: 'w-11', color: '#f0a23b' },
];

/** Little confetti dots sprinkled around the band. */
const CONFETTI = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  x: (i * 53.7) % 100,
  y: 8 + ((i * 37.3) % 84),
  c: ['#8b7bff', '#e0579f', '#f0a23b', '#10b981'][i % 4],
  r: i % 3 === 0,
}));

/**
 * A joyful doodle band under the Skills cards: a hand-drawn dotted path winds across,
 * with big doodles bouncing along it and handwritten notes. Purely decorative.
 */
export function SkillScenes() {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden className="relative mt-10 h-56 select-none sm:h-64">
      {/* confetti */}
      {CONFETTI.map((c) => (
        <motion.span
          key={c.id}
          className={`absolute ${c.r ? 'size-2 rounded-full' : 'h-2.5 w-1.5 rounded-[2px]'}`}
          style={{ left: `${c.x}%`, top: `${c.y}%`, background: c.c, opacity: 0.55 }}
          initial={{ scale: 0, rotate: 0 }}
          whileInView={{ scale: 1, rotate: c.id * 40 }}
          viewport={VIEW}
          transition={{ delay: 0.2 + (c.id % 6) * 0.08, type: 'spring', stiffness: 260, damping: 14 }}
        />
      ))}

      {/* the winding dotted path */}
      <svg viewBox="0 0 1000 200" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <motion.path
          d="M10 120 C 90 30, 160 40, 210 90 S 300 170, 360 120 S 470 30, 540 100 S 640 170, 700 110 S 820 30, 880 90 S 960 150, 990 70"
          fill="none"
          stroke="currentColor"
          className="text-accent/45"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="2 12"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={VIEW}
          transition={{ duration: 2.2, ease: 'easeInOut' }}
        />
      </svg>

      {/* doodles + notes */}
      {STOPS.map((s, i) => (
        <motion.div
          key={s.kind + i}
          className={`absolute flex -translate-x-1/2 flex-col items-center ${s.mobile ? '' : 'hidden sm:flex'}`}
          style={{ left: `${s.x}%`, top: `${s.y}%` }}
          initial={{ scale: 0, rotate: -20 }}
          whileInView={{ scale: 1, rotate: 0 }}
          viewport={VIEW}
          transition={{ delay: 0.3 + i * 0.15, type: 'spring', stiffness: 240, damping: 12 }}
        >
          {s.note && s.noteSide === 'top' ? (
            <span className="mb-1 font-hand text-lg leading-none whitespace-nowrap sm:text-2xl" style={{ color: s.color }}>
              {s.note}
            </span>
          ) : null}
          <motion.div
            className={`relative ${s.w} aspect-square cursor-pointer`}
            animate={reduce ? undefined : { y: [0, -10, 0], rotate: [0, i % 2 ? 8 : -8, 0] }}
            transition={{ duration: 2.4 + (i % 3) * 0.6, repeat: Infinity, ease: 'easeInOut', delay: i * 0.2 }}
            whileHover={{ scale: 1.3, rotate: i % 2 ? -14 : 14 }}
            style={{ pointerEvents: 'auto' }}
          >
            <span className="absolute inset-[18%] rounded-full blur-md" style={{ background: s.color, opacity: 0.22 }} />
            <Doodle kind={s.kind} className="inset-0 size-full" color={s.color} stroke={3.5} drift={false} delay={i * 0.4} />
          </motion.div>
          {s.note && s.noteSide === 'bottom' ? (
            <span className={`mt-1 font-hand text-lg leading-none whitespace-nowrap sm:text-2xl ${s.noteDesktopOnly ? 'hidden sm:block' : ''}`} style={{ color: s.color }}>
              {s.note}
            </span>
          ) : null}
        </motion.div>
      ))}
    </div>
  );
}
