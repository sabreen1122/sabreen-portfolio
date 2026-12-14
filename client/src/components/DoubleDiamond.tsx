import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';

const ease = [0.22, 1, 0.36, 1] as const;

const PHASES = [
  { name: 'Discover', hint: 'Research widely', color: '#8b7bff', y: 92 },
  { name: 'Define', hint: 'Frame the problem', color: '#e0579f', y: 196 },
  { name: 'Develop', hint: 'Explore ideas', color: '#f0a23b', y: 304 },
  { name: 'Deliver', hint: 'Test & ship', color: '#10b981', y: 408 },
] as const;

// Two diamonds stacked vertically: wide = diverge, narrow = converge.
const OUTLINE = 'M210 40 L318 144 L210 248 L102 144 Z M210 252 L318 356 L210 460 L102 356 Z';
// The route the "idea" travels: zig-zags through both diamonds, top to bottom.
const ROUTE = 'M210 40 L318 144 L210 248 L102 144 L210 40 M210 252 L102 356 L210 460 L318 356 L210 252';

/**
 * About-section illustration: the Double Diamond design process, drawn vertically.
 * The outline draws in, phases light up in turn, and a glowing dot keeps travelling
 * the route — a quiet nod to how every project here was made.
 */
export function DoubleDiamond() {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const t = window.setInterval(() => setActive((i) => (i + 1) % PHASES.length), 1800);
    return () => window.clearInterval(t);
  }, [reduce]);

  return (
    <div className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#ece8ff] via-[#f7f4ff] to-[#ffeede] dark:from-[#1d1a45] dark:via-[#141838] dark:to-[#2b1f17]">
      <div aria-hidden className="absolute inset-0 opacity-50 [background-image:radial-gradient(rgb(16_22_46/0.18)_1px,transparent_1px)] [background-size:16px_16px] dark:[background-image:radial-gradient(rgb(255_255_255/0.14)_1px,transparent_1px)]" />

      <svg viewBox="0 0 420 500" className="relative h-auto w-[96%] overflow-visible" role="img" aria-labelledby="dd-title">
        <title id="dd-title">The Double Diamond design process: Discover, Define, Develop, Deliver</title>
        <defs>
          <linearGradient id="dd-stroke" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8b7bff" />
            <stop offset="0.35" stopColor="#e0579f" />
            <stop offset="0.7" stopColor="#f0a23b" />
            <stop offset="1" stopColor="#10b981" />
          </linearGradient>
          <filter id="dd-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>

        {/* Phase bands */}
        {PHASES.map((p, i) => {
          const on = i === active;
          return (
            <motion.rect
              key={p.name}
              x="72"
              y={i < 2 ? 40 + i * 104 : 252 + (i - 2) * 104}
              width="276"
              height="104"
              rx="14"
              fill={p.color}
              initial={false}
              animate={{ opacity: on ? 0.16 : 0 }}
              transition={{ duration: 0.6 }}
            />
          );
        })}

        {/* Glow + outline */}
        <path d={OUTLINE} fill="none" stroke="url(#dd-stroke)" strokeWidth="10" opacity=".35" filter="url(#dd-glow)" />
        <motion.path
          d={OUTLINE}
          fill="none"
          stroke="url(#dd-stroke)"
          strokeWidth="3.5"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: false }}
          transition={{ duration: 2.2, ease: 'easeInOut' }}
        />
        {/* Centre spines */}
        <line x1="102" y1="144" x2="318" y2="144" stroke="currentColor" strokeOpacity=".12" strokeDasharray="4 5" />
        <line x1="102" y1="356" x2="318" y2="356" stroke="currentColor" strokeOpacity=".12" strokeDasharray="4 5" />

        {/* Problem / solution markers */}
        {[
          { y: 248, label: 'Problem', color: '#e0579f' },
          { y: 460, label: 'Solution', color: '#10b981' },
        ].map((m, i) => (
          <motion.g key={m.label} initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: false }} transition={{ delay: 1.6 + i * 0.3, type: 'spring', stiffness: 260, damping: 14 }} style={{ transformOrigin: `210px ${m.y}px` }}>
            <circle cx="210" cy={m.y} r="7" fill={m.color} />
            <circle cx="210" cy={m.y} r="12" fill="none" stroke={m.color} strokeOpacity=".4" strokeWidth="2" />
          </motion.g>
        ))}
        <circle cx="210" cy="40" r="6" fill="#8b7bff" />

        {/* Travelling idea */}
        {!reduce ? (
          <circle r="7" fill="#fff" stroke="#8b7bff" strokeWidth="3" style={{ filter: 'drop-shadow(0 0 8px #a99cff)' }}>
            <animateMotion dur="9s" repeatCount="indefinite" path={ROUTE} rotate="auto" />
          </circle>
        ) : null}

        {/* Phase labels */}
        {PHASES.map((p, i) => {
          const on = i === active;
          const left = i % 2 === 0;
          return (
            <motion.g
              key={p.name}
              initial={{ opacity: 0, x: left ? -10 : 10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: false }}
              transition={{ delay: 0.6 + i * 0.2, duration: 0.6, ease }}
            >
              <text
                x={left ? 146 : 274}
                y={p.y - 4}
                textAnchor={left ? 'end' : 'start'}
                fontSize="15"
                fontWeight="800"
                fill={on ? p.color : 'currentColor'}
                style={{ transition: 'fill 0.5s' }}
                className="font-display"
              >
                {p.name}
              </text>
              <text x={left ? 146 : 274} y={p.y + 13} textAnchor={left ? 'end' : 'start'} fontSize="10.5" fill="currentColor" opacity=".55">
                {p.hint}
              </text>
            </motion.g>
          );
        })}
      </svg>

    </div>
  );
}
