import { motion, useReducedMotion } from 'framer-motion';
import { createContext, useContext, useId } from 'react';

/** Each illustration gets its own gradient id, so several on one page don't collide. */
const GradId = createContext('pv-grad');
const useGrad = () => `url(#${useContext(GradId)})`;

const ease = [0.22, 1, 0.36, 1] as const;
const VIEW = { once: false, margin: '0px 0px -15% 0px' } as const;
const FG = 'var(--fg)';
const RAISED = 'var(--bg-raised)';
const ACCENT = 'var(--accent)';
const PINK = '#e0579f';
const WARM = 'var(--warm)';
const MINT = '#10b981';

/** Research: interview bubbles appear while a magnifier scans them. */
function Research({ reduce }: { reduce: boolean }) {
  return (
    <>
      {[
        { x: 18, y: 18, w: 96, c: ACCENT },
        { x: 92, y: 52, w: 104, c: PINK },
        { x: 30, y: 86, w: 84, c: WARM },
      ].map((b, i) => (
        <motion.g key={i} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={VIEW} transition={{ delay: 0.15 + i * 0.25, duration: 0.5, ease }}>
          <rect x={b.x} y={b.y} width={b.w} height="26" rx="13" fill={b.c} opacity=".16" />
          <circle cx={b.x + 13} cy={b.y + 13} r="6" fill={b.c} />
          <rect x={b.x + 25} y={b.y + 9} width={b.w - 40} height="3.5" rx="1.75" fill={FG} opacity=".45" />
          <rect x={b.x + 25} y={b.y + 15} width={(b.w - 40) * 0.6} height="3.5" rx="1.75" fill={FG} opacity=".25" />
        </motion.g>
      ))}
      <motion.g
        animate={reduce ? undefined : { x: [0, 90, 40, 0], y: [0, 30, 66, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <circle cx="70" cy="40" r="17" fill={RAISED} fillOpacity=".35" stroke={FG} strokeWidth="3.5" />
        <line x1="82" y1="52" x2="94" y2="64" stroke={FG} strokeWidth="5" strokeLinecap="round" />
      </motion.g>
    </>
  );
}

/** Storytelling: a three-panel storyboard draws in, panel by panel — confusion, jargon, relief. */
function Storytelling({ reduce }: { reduce: boolean }) {
  const ORANGE = '#f97316';
  const panels = [8, 79, 150];
  return (
    <>
      {panels.map((x, i) => (
        <motion.g
          key={x}
          initial={{ opacity: 0, y: 12, rotate: i === 1 ? 0 : i === 0 ? -3 : 3 }}
          whileInView={{ opacity: 1, y: 0, rotate: 0 }}
          viewport={VIEW}
          transition={{ delay: 0.15 + i * 0.35, duration: 0.55, ease }}
          style={{ transformOrigin: `${x + 31}px 63px` }}
        >
          <rect x={x} y="14" width="62" height="98" rx="8" fill={RAISED} stroke={FG} strokeWidth="2.5" />
          <text x={x + 53} y="107" fontSize="8" fontWeight="800" fill={FG} opacity=".45">
            {i + 1}
          </text>
        </motion.g>
      ))}

      {/* Panel 1: a person with a question */}
      <motion.g initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={VIEW} transition={{ delay: 0.45 }}>
        <circle cx="39" cy="66" r="9" fill={ORANGE} />
        <path d="M24 104 C 24 86, 54 86, 54 104 Z" fill={ORANGE} opacity=".85" />
        <path d="M18 36 h28 a6 6 0 0 1 6 6 v6 a6 6 0 0 1 -6 6 h-16 l-6 5 v-5 h-6 a6 6 0 0 1 -6 -6 v-6 a6 6 0 0 1 6 -6 z" fill={FG} opacity=".1" />
        <motion.g animate={reduce ? undefined : { y: [0, -3, 0] }} transition={{ duration: 1.4, repeat: Infinity }}>
          <text x="28" y="50" fontSize="12" fontWeight="900" fill={FG}>
            ?
          </text>
        </motion.g>
      </motion.g>

      {/* Panel 2: phone shouting jargon */}
      <motion.g initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={VIEW} transition={{ delay: 0.8 }}>
        <rect x="96" y="40" width="28" height="52" rx="5" fill={FG} />
        <rect x="99" y="46" width="22" height="38" rx="2" fill={RAISED} />
        <motion.g
          animate={reduce ? undefined : { rotate: [-4, 4, -4] }}
          transition={{ duration: 0.5, repeat: Infinity }}
          style={{ transformOrigin: '110px 36px' }}
        >
          <rect x="86" y="28" width="48" height="15" rx="4" fill={PINK} />
          <text x="110" y="39" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#fff">
            F&amp;O?!
          </text>
        </motion.g>
        {[54, 62, 70].map((y, k) => (
          <rect key={y} x="102" y={y} width={[16, 12, 14][k]} height="3" rx="1.5" fill={FG} opacity=".3" />
        ))}
        <path d="M89 98 l4 -6 M131 98 l-4 -6 M110 102 v-6" stroke={PINK} strokeWidth="2" strokeLinecap="round" />
      </motion.g>

      {/* Panel 3: relief, and things rising */}
      <motion.g initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={VIEW} transition={{ delay: 1.15 }}>
        <circle cx="181" cy="66" r="9" fill={MINT} />
        <path d="M177 67 q4 4 8 0" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <path d="M166 104 C 166 86, 196 86, 196 104 Z" fill={MINT} opacity=".85" />
        <motion.path
          d="M160 52 L172 44 L180 48 L198 32"
          fill="none"
          stroke={ACCENT}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={VIEW}
          transition={{ delay: 1.35, duration: 0.8 }}
        />
        <path d="M191 31 L198 32 L197 39" fill="none" stroke={ACCENT} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {!reduce ? (
          <motion.circle
            cx="198"
            cy="32"
            r="3"
            fill={WARM}
            animate={{ r: [3, 9], opacity: [0.8, 0] }}
            transition={{ duration: 1.4, repeat: Infinity, delay: 2 }}
          />
        ) : null}
      </motion.g>
    </>
  );
}

/** Journey map: an emotion line draws itself across stages, dipping at the pain point. */
function Journey({ reduce }: { reduce: boolean }) {
  const grad = useGrad();
  const pts = [
    [24, 50],
    [72, 34],
    [120, 92],
    [168, 60],
    [204, 28],
  ] as const;
  return (
    <>
      {pts.map(([x], i) => (
        <line key={i} x1={x} y1="14" x2={x} y2="112" stroke={FG} strokeOpacity=".08" strokeDasharray="3 4" />
      ))}
      <motion.path
        d="M24 50 C 48 30, 56 30, 72 34 S 104 96, 120 92 S 150 62, 168 60 S 196 30, 204 28"
        fill="none"
        stroke={grad}
        strokeWidth="3.5"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={VIEW}
        transition={{ duration: 1.6, ease: 'easeInOut' }}
      />
      {pts.map(([x, y], i) => (
        <motion.circle
          key={i}
          cx={x}
          cy={y}
          r={i === 2 ? 7 : 5}
          fill={i === 2 ? PINK : RAISED}
          stroke={i === 2 ? PINK : ACCENT}
          strokeWidth="2.5"
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={VIEW}
          transition={{ delay: 0.25 + i * 0.3, type: 'spring', stiffness: 300, damping: 15 }}
        />
      ))}
      {!reduce ? (
        <motion.circle
          cx="120"
          cy="92"
          r="7"
          fill="none"
          stroke={PINK}
          strokeWidth="2"
          animate={{ r: [7, 18], opacity: [0.8, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, delay: 1.4 }}
        />
      ) : null}
      <motion.text x="132" y="112" fontSize="10" fontWeight="700" fill={PINK} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={VIEW} transition={{ delay: 1.3 }}>
        pain point
      </motion.text>
    </>
  );
}

/** Information architecture: a sitemap tree grows from the root. */
function Architecture() {
  const kids = [40, 110, 180];
  return (
    <>
      <motion.rect x="86" y="10" width="48" height="22" rx="6" fill={ACCENT} initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={VIEW} transition={{ duration: 0.4, ease }} style={{ transformOrigin: '110px 21px' }} />
      {kids.map((x, i) => (
        <g key={x}>
          <motion.path
            d={`M110 32 V 46 H ${x} V 58`}
            fill="none"
            stroke={FG}
            strokeOpacity=".35"
            strokeWidth="2"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={VIEW}
            transition={{ delay: 0.3 + i * 0.12, duration: 0.5 }}
          />
          <motion.rect
            x={x - 22}
            y="58"
            width="44"
            height="18"
            rx="5"
            fill={[PINK, WARM, MINT][i]}
            initial={{ opacity: 0, y: -6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEW}
            transition={{ delay: 0.6 + i * 0.12, duration: 0.4 }}
          />
          {[0, 1].map((j) => (
            <motion.g key={j} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={VIEW} transition={{ delay: 1 + i * 0.12 + j * 0.1 }}>
              <path d={`M${x} 76 V ${88 + j * 16} H ${x + 10}`} fill="none" stroke={FG} strokeOpacity=".25" strokeWidth="1.5" />
              <rect x={x + 10} y={83 + j * 16} width="22" height="10" rx="3" fill={FG} opacity=".14" />
            </motion.g>
          ))}
        </g>
      ))}
    </>
  );
}

/** Wireframes: three low-fi screens snap into a row, their blocks sketching in. */
function Wireframes({ reduce }: { reduce: boolean }) {
  return (
    <>
      {[0, 1, 2].map((i) => {
        const x = 22 + i * 64;
        return (
          <motion.g key={i} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={VIEW} transition={{ delay: i * 0.15, duration: 0.5, ease }}>
            <rect x={x} y="12" width="52" height="102" rx="9" fill={RAISED} stroke={FG} strokeOpacity=".5" strokeWidth="2" strokeDasharray="4 3" />
            <rect x={x + 7} y="24" width="38" height="24" rx="4" fill={FG} opacity=".1" />
            <line x1={x + 7} y1="24" x2={x + 45} y2="48" stroke={FG} strokeOpacity=".2" />
            <line x1={x + 45} y1="24" x2={x + 7} y2="48" stroke={FG} strokeOpacity=".2" />
            {[56, 64, 72].map((y, k) => (
              <motion.rect
                key={y}
                x={x + 7}
                y={y}
                height="4"
                rx="2"
                fill={FG}
                opacity=".22"
                initial={{ width: 0 }}
                whileInView={{ width: [32, 24, 28][k] }}
                viewport={VIEW}
                transition={{ delay: 0.5 + i * 0.15 + k * 0.08, duration: 0.4 }}
              />
            ))}
            <rect x={x + 7} y="96" width="38" height="9" rx="4.5" fill={i === 1 ? ACCENT : FG} opacity={i === 1 ? 1 : 0.2} />
          </motion.g>
        );
      })}
      {!reduce ? (
        <motion.path
          d="M74 100 C 80 108, 84 108, 86 100"
          stroke={ACCENT}
          strokeWidth="2"
          fill="none"
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      ) : null}
    </>
  );
}

/** High-fidelity: a polished card with gradient header, toggles and a glowing button. */
function HighFidelity({ reduce }: { reduce: boolean }) {
  const grad = useGrad();
  return (
    <>
      <motion.g initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={VIEW} transition={{ duration: 0.6, ease }} style={{ transformOrigin: '110px 63px' }}>
        <rect x="48" y="8" width="124" height="110" rx="14" fill={RAISED} stroke={FG} strokeOpacity=".12" />
        <rect x="56" y="16" width="108" height="40" rx="9" fill={grad} />
        <circle cx="72" cy="36" r="8" fill="#fff" opacity=".85" />
        <rect x="86" y="30" width="48" height="5" rx="2.5" fill="#fff" />
        <rect x="86" y="39" width="30" height="4" rx="2" fill="#fff" opacity=".7" />
        {[64, 80].map((y, i) => (
          <g key={y}>
            <rect x="58" y={y} width="56" height="5" rx="2.5" fill={FG} opacity=".55" />
            <rect x="136" y={y - 3} width="22" height="12" rx="6" fill={i === 0 ? MINT : FG} opacity={i === 0 ? 1 : 0.18} />
            <motion.circle
              cy={y + 3}
              r="4.5"
              fill="#fff"
              initial={{ cx: 142 }}
              animate={reduce ? { cx: i === 0 ? 152 : 142 } : { cx: i === 0 ? [142, 152, 152, 142] : [142, 142, 152, 152] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            />
          </g>
        ))}
        <rect x="58" y="96" width="104" height="14" rx="7" fill={ACCENT} />
      </motion.g>
      {[
        [30, 30, ACCENT],
        [190, 40, PINK],
        [196, 96, WARM],
      ].map(([x, y, c], i) => (
        <motion.circle
          key={i}
          cx={x as number}
          cy={y as number}
          r="8"
          fill={c as string}
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={VIEW}
          transition={{ delay: 0.5 + i * 0.12, type: 'spring', stiffness: 260, damping: 12 }}
        />
      ))}
    </>
  );
}

/** Prototype: tap on one screen, a connector flows, the next screen lights up. */
function Prototype({ reduce }: { reduce: boolean }) {
  return (
    <>
      {[34, 134].map((x, i) => (
        <g key={x}>
          <rect x={x} y="10" width="54" height="106" rx="10" fill={RAISED} stroke={FG} strokeOpacity=".5" strokeWidth="2" />
          <rect x={x + 7} y="20" width="40" height="18" rx="4" fill={i === 0 ? ACCENT : PINK} opacity=".85" />
          {[46, 54, 62].map((y) => (
            <rect key={y} x={x + 7} y={y} width="34" height="4" rx="2" fill={FG} opacity=".2" />
          ))}
          <rect x={x + 7} y="92" width="40" height="12" rx="6" fill={i === 0 ? FG : MINT} opacity={i === 0 ? 0.9 : 1} />
        </g>
      ))}
      <motion.path
        d="M84 98 C 110 98, 108 30, 134 30"
        fill="none"
        stroke={ACCENT}
        strokeWidth="2.5"
        strokeDasharray="5 5"
        animate={reduce ? undefined : { strokeDashoffset: [0, -40] }}
        transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
      />
      <path d="M128 25 L 135 30 L 128 35" fill="none" stroke={ACCENT} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {!reduce ? (
        <motion.circle cx="61" cy="98" fill={ACCENT} animate={{ r: [3, 16], opacity: [0.7, 0] }} transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 0.4 }} />
      ) : null}
      <circle cx="61" cy="98" r="4" fill="#fff" stroke={ACCENT} strokeWidth="2" />
    </>
  );
}

/** Testing: bars rise and a satisfaction score fills to 4.4 / 5. */
function Testing() {
  const grad = useGrad();
  const bars = [46, 62, 54, 80, 92];
  return (
    <>
      <line x1="20" y1="112" x2="140" y2="112" stroke={FG} strokeOpacity=".2" strokeWidth="2" />
      {bars.map((h, i) => (
        <motion.rect
          key={i}
          x={26 + i * 22}
          width="14"
          rx="4"
          fill={i === bars.length - 1 ? grad : ACCENT}
          opacity={i === bars.length - 1 ? 1 : 0.35 + i * 0.12}
          initial={{ height: 0, y: 112 }}
          whileInView={{ height: h, y: 112 - h }}
          viewport={VIEW}
          transition={{ delay: 0.1 + i * 0.12, duration: 0.7, ease }}
        />
      ))}
      <g>
        <rect x="150" y="30" width="58" height="62" rx="12" fill={RAISED} stroke={FG} strokeOpacity=".12" />
        <motion.text x="179" y="64" textAnchor="middle" fontSize="20" fontWeight="800" fill={FG} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={VIEW} transition={{ delay: 0.8 }}>
          4.4
        </motion.text>
        {[0, 1, 2, 3, 4].map((s) => (
          <motion.path
            key={s}
            d="M0 -4 L1.2 -1.2 L4 -1.2 L1.8 0.6 L2.6 3.4 L0 1.8 L-2.6 3.4 L-1.8 0.6 L-4 -1.2 L-1.2 -1.2 Z"
            transform={`translate(${163 + s * 8} 78)`}
            fill={s < 4 ? WARM : FG}
            fillOpacity={s < 4 ? 1 : 0.2}
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={VIEW}
            transition={{ delay: 0.9 + s * 0.1, type: 'spring', stiffness: 400, damping: 12 }}
          />
        ))}
      </g>
    </>
  );
}

const SCENES = [Research, Storytelling, Journey, Architecture, Wireframes, HighFidelity, Prototype, Testing];

/** One animated illustration per process step, matched by index. */
export function ProcessVisual({ index }: { index: number }) {
  const gid = `pv-grad-${useId().replace(/:/g, '')}`;
  const reduce = useReducedMotion() ?? false;
  const Scene = SCENES[index % SCENES.length]!;
  return (
    <svg viewBox="0 0 220 126" className="h-auto w-full" aria-hidden>
      <defs>
        <linearGradient id={gid} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="var(--accent)" />
          <stop offset="1" stopColor="#e0579f" />
        </linearGradient>
      </defs>
      <GradId.Provider value={gid}>
        <Scene reduce={reduce} />
      </GradId.Provider>
    </svg>
  );
}
