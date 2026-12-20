import { motion, useReducedMotion } from 'framer-motion';
import { Doodle, type DoodleKind } from './Doodles';

const VIEW = { once: false, margin: '0px 0px -10% 0px' } as const;

/**
 * How a project travels, from first idea to happy users. One doodle per step,
 * sitting on the wave's crests (label above) and dips (label below), in order.
 */
const STEPS: { kind: DoodleKind; label: string; color: string; w: string }[] = [
  { kind: 'bulb', label: 'Ideation', color: '#f0a23b', w: 'w-12' },
  { kind: 'heart', label: 'User Research', color: '#e0579f', w: 'w-11' },
  { kind: 'pencil', label: 'UI/UX Design', color: '#6c4cf1', w: 'w-12' },
  { kind: 'spiral', label: 'Design Iteration', color: '#8b7bff', w: 'w-12' },
  { kind: 'cursor', label: 'Interactive Prototyping', color: '#10b981', w: 'w-10' },
  { kind: 'star', label: 'Usability Testing', color: '#f0a23b', w: 'w-11' },
  { kind: 'sparkle', label: 'AI-Assisted Development', color: '#4f7cff', w: 'w-10' },
  { kind: 'smile', label: 'Happy Users', color: '#e0579f', w: 'w-12' },
];

/** The wave: eight alternating crests and dips, one per step (viewBox 0 0 1000 200). */
const WAVE = 'M0 100 C 20 100, 32.5 50, 62.5 50 C 125.0 50, 125.0 150, 187.5 150 C 250.0 150, 250.0 50, 312.5 50 C 375.0 50, 375.0 150, 437.5 150 C 500.0 150, 500.0 50, 562.5 50 C 625.0 50, 625.0 150, 687.5 150 C 750.0 150, 750.0 50, 812.5 50 C 875.0 50, 875.0 150, 937.5 150 C 967.5 150, 980 100, 1000 100';
/** Small arrowheads halfway between steps, pointing along the wave. */
const ARROWS = [
  'M112.6 97.1 L129.8 107.6 L127.9 87.6',
  'M252.9 112.4 L254.8 92.4 L237.6 102.9',
  'M362.6 97.1 L379.8 107.6 L377.9 87.6',
  'M502.9 112.4 L504.8 92.4 L487.6 102.9',
  'M612.6 97.1 L629.8 107.6 L627.9 87.6',
  'M752.9 112.4 L754.8 92.4 L737.6 102.9',
  'M862.6 97.1 L879.8 107.6 L877.9 87.6',
];

/** Little confetti dots sprinkled around the band. */
const CONFETTI = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  x: (i * 53.7) % 100,
  y: 6 + ((i * 37.3) % 88),
  c: ['#8b7bff', '#e0579f', '#f0a23b', '#10b981'][i % 4],
  r: i % 3 === 0,
}));

/**
 * A joyful doodle band under the Skills cards: a hand-drawn dotted wave carries the eight
 * steps of a project, each with a bouncing doodle and a handwritten label. On phones the
 * steps wrap as a short handwritten list. Purely decorative (the same steps are listed
 * in the How I work section).
 */
export function SkillScenes() {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden className="select-none">
      {/* Phones: the steps as a handwritten list with arrows */}
      <ol className="mt-10 flex flex-wrap items-center justify-center gap-x-2 gap-y-3 px-2 sm:hidden">
        {STEPS.map((s, i) => (
          <motion.li
            key={s.label}
            className="flex items-center gap-1.5"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEW}
            transition={{ delay: 0.1 + i * 0.08, type: 'spring', stiffness: 240, damping: 16 }}
          >
            <span className="relative size-6 shrink-0">
              <Doodle kind={s.kind} className="inset-0 size-full" color={s.color} stroke={3.5} drift={false} />
            </span>
            <span className="font-hand text-xl leading-none" style={{ color: s.color }}>
              {s.label}
            </span>
            {i < STEPS.length - 1 ? <span className="font-hand text-xl text-muted">→</span> : null}
          </motion.li>
        ))}
      </ol>

      {/* Tablets and up: the wave */}
      <div className="relative mt-6 hidden h-[22rem] sm:block">
        {CONFETTI.map((c) => (
          <motion.span
            key={c.id}
            className={`absolute ${c.r ? 'size-2 rounded-full' : 'h-2.5 w-1.5 rounded-[2px]'}`}
            style={{ left: `${c.x}%`, top: `${c.y}%`, background: c.c, opacity: 0.5 }}
            initial={{ scale: 0, rotate: 0 }}
            whileInView={{ scale: 1, rotate: c.id * 40 }}
            viewport={VIEW}
            transition={{ delay: 0.2 + (c.id % 6) * 0.08, type: 'spring', stiffness: 260, damping: 14 }}
          />
        ))}

        {/* The wave and its steps sit in an inner box, leaving room for labels above and below */}
        <div className="absolute inset-x-0 top-16 bottom-14">
        <svg viewBox="0 0 1000 200" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
          <motion.path
            d={WAVE}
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
            transition={{ duration: 2.4, ease: 'easeInOut' }}
          />
          {ARROWS.map((d, i) => (
            <motion.path
              key={d}
              d={d}
              fill="none"
              stroke="currentColor"
              className="text-accent/70"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={VIEW}
              transition={{ delay: 0.5 + i * 0.28, duration: 0.3 }}
            />
          ))}
        </svg>

        {STEPS.map((s, i) => {
          const crest = i % 2 === 0;
          return (
            <motion.div
              key={s.label}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${6.25 + i * 12.5}%`, top: crest ? '25%' : '75%' }}
              initial={{ scale: 0, rotate: -20 }}
              whileInView={{ scale: 1, rotate: 0 }}
              viewport={VIEW}
              transition={{ delay: 0.3 + i * 0.28, type: 'spring', stiffness: 240, damping: 12 }}
            >
              <motion.div
                className={`relative ${s.w} aspect-square cursor-pointer`}
                animate={reduce ? undefined : { y: [0, -8, 0], rotate: [0, i % 2 ? 8 : -8, 0] }}
                transition={{ duration: 2.4 + (i % 3) * 0.6, repeat: Infinity, ease: 'easeInOut', delay: i * 0.2 }}
                whileHover={{ scale: 1.3, rotate: i % 2 ? -14 : 14 }}
                style={{ pointerEvents: 'auto' }}
              >
                <span className="absolute inset-[18%] rounded-full blur-md" style={{ background: s.color, opacity: 0.22 }} />
                <Doodle kind={s.kind} className="inset-0 size-full" color={s.color} stroke={3.5} drift={false} delay={i * 0.4} />
              </motion.div>
              <span
                className={`absolute left-1/2 -translate-x-1/2 text-center font-hand text-lg leading-[1.05] lg:text-[1.35rem] ${crest ? 'bottom-full mb-1.5' : 'top-full mt-1.5'} w-[9.5rem] lg:w-[11rem]`}
                style={{ color: s.color }}
              >
                {s.label}
              </span>
            </motion.div>
          );
        })}
        </div>
      </div>
    </div>
  );
}
