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

/** Research (Medely): the questions people asked themselves appear while a magnifier scans them. */
function Research({ reduce }: { reduce: boolean }) {
  return (
    <>
      {[
        { x: 14, y: 16, w: 104, c: ACCENT, t: 'Did I take it?' },
        { x: 96, y: 50, w: 108, c: PINK, t: 'Refill again?' },
        { x: 26, y: 84, w: 98, c: WARM, t: 'Is Mum okay?' },
      ].map((b, i) => (
        <motion.g key={i} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={VIEW} transition={{ delay: 0.15 + i * 0.25, duration: 0.5, ease }}>
          <rect x={b.x} y={b.y} width={b.w} height="26" rx="13" fill={b.c} opacity=".16" />
          {/* a little capsule instead of an avatar dot */}
          <rect x={b.x + 6} y={b.y + 9} width="15" height="8" rx="4" fill={b.c} />
          <line x1={b.x + 13.5} y1={b.y + 9} x2={b.x + 13.5} y2={b.y + 17} stroke="#fff" strokeWidth="1.4" />
          <text x={b.x + 27} y={b.y + 16.5} fontSize="8.5" fontWeight="700" fill={FG} opacity=".75">
            {b.t}
          </text>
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

/** Storytelling (Medely): Meera's three-panel story — a forgotten pill, a gentle reminder, relief. */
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

      {/* Panel 1: Meera, unsure whether she took her pill */}
      <motion.g initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={VIEW} transition={{ delay: 0.45 }}>
        <circle cx="39" cy="66" r="9" fill={ORANGE} />
        <path d="M24 104 C 24 86, 54 86, 54 104 Z" fill={ORANGE} opacity=".85" />
        <path d="M18 30 h28 a6 6 0 0 1 6 6 v12 a6 6 0 0 1 -6 6 h-16 l-6 5 v-5 h-6 a6 6 0 0 1 -6 -6 v-12 a6 6 0 0 1 6 -6 z" fill={FG} opacity=".1" />
        <rect x="21" y="36" width="16" height="8" rx="4" fill={PINK} />
        <line x1="29" y1="36" x2="29" y2="44" stroke="#fff" strokeWidth="1.4" />
        <motion.g animate={reduce ? undefined : { y: [0, -3, 0] }} transition={{ duration: 1.4, repeat: Infinity }}>
          <text x="40" y="45" fontSize="12" fontWeight="900" fill={FG}>
            ?
          </text>
        </motion.g>
      </motion.g>

      {/* Panel 2: the phone gently reminds her */}
      <motion.g initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={VIEW} transition={{ delay: 0.8 }}>
        <rect x="96" y="40" width="28" height="52" rx="5" fill={FG} />
        <rect x="99" y="46" width="22" height="38" rx="2" fill={RAISED} />
        <motion.g
          animate={reduce ? undefined : { rotate: [-4, 4, -4] }}
          transition={{ duration: 0.6, repeat: Infinity }}
          style={{ transformOrigin: '110px 36px' }}
        >
          <rect x="88" y="27" width="44" height="15" rx="4" fill={MINT} />
          <text x="110" y="38" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#fff">
            8:00 AM
          </text>
        </motion.g>
        <rect x="102" y="56" width="16" height="8" rx="4" fill={PINK} />
        <line x1="110" y1="56" x2="110" y2="64" stroke="#fff" strokeWidth="1.4" />
        <rect x="102" y="70" width="16" height="6" rx="3" fill={MINT} />
        <path d="M89 98 l4 -6 M131 98 l-4 -6 M110 102 v-6" stroke={MINT} strokeWidth="2" strokeLinecap="round" />
      </motion.g>

      {/* Panel 3: dose taken, and a smile */}
      <motion.g initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={VIEW} transition={{ delay: 1.15 }}>
        <circle cx="181" cy="66" r="9" fill={MINT} />
        <path d="M177 67 q4 4 8 0" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <path d="M166 104 C 166 86, 196 86, 196 104 Z" fill={MINT} opacity=".85" />
        <motion.path
          d="M170 40 L178 48 L194 30"
          fill="none"
          stroke={ACCENT}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={VIEW}
          transition={{ delay: 1.35, duration: 0.6 }}
        />
        {!reduce ? (
          <motion.circle
            cx="194"
            cy="30"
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

/** Journey map (Medely): a day of doses as an emotion line, dipping at the missed dose. */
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
        missed dose
      </motion.text>
    </>
  );
}

/** Information architecture (Medely): the app's sections grow from Home. */
function Architecture() {
  const kids = [
    { x: 31, label: 'Reminders', c: ACCENT },
    { x: 85, label: 'Health', c: PINK },
    { x: 139, label: 'Caregiver', c: MINT },
    { x: 193, label: 'Shop', c: WARM },
  ];
  return (
    <>
      <motion.g initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={VIEW} transition={{ duration: 0.4, ease }} style={{ transformOrigin: '110px 21px' }}>
        <rect x="84" y="8" width="52" height="22" rx="6" fill={FG} />
        <text x="110" y="22.5" textAnchor="middle" fontSize="9" fontWeight="800" fill={RAISED}>
          Home
        </text>
      </motion.g>
      {kids.map((k, i) => (
        <g key={k.label}>
          <motion.path
            d={`M110 30 V 44 H ${k.x} V 54`}
            fill="none"
            stroke={FG}
            strokeOpacity=".35"
            strokeWidth="2"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={VIEW}
            transition={{ delay: 0.3 + i * 0.12, duration: 0.5 }}
          />
          <motion.g initial={{ opacity: 0, y: -6 }} whileInView={{ opacity: 1, y: 0 }} viewport={VIEW} transition={{ delay: 0.6 + i * 0.12, duration: 0.4 }}>
            <rect x={k.x - 25} y="54" width="50" height="18" rx="5" fill={k.c} />
            <text x={k.x} y="66" textAnchor="middle" fontSize="7.4" fontWeight="800" fill="#fff">
              {k.label}
            </text>
          </motion.g>
          {[0, 1].map((j) => (
            <motion.g key={j} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={VIEW} transition={{ delay: 1 + i * 0.12 + j * 0.1 }}>
              <path d={`M${k.x} 72 V ${86 + j * 15}`} fill="none" stroke={k.c} strokeOpacity=".5" strokeWidth="1.5" />
              <rect x={k.x - 15} y={81 + j * 15} width="30" height="9" rx="3" fill={k.c} opacity=".28" />
            </motion.g>
          ))}
        </g>
      ))}
    </>
  );
}

/** Wireframes (Medely): three low-fi phone screens snap into a row, their blocks sketching in. */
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

/** High-fidelity (Medely): the polished dose card, with today's medicines and a Taken button. */
function HighFidelity({ reduce }: { reduce: boolean }) {
  const grad = useGrad();
  return (
    <>
      <motion.g initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={VIEW} transition={{ duration: 0.6, ease }} style={{ transformOrigin: '110px 63px' }}>
        <rect x="48" y="8" width="124" height="110" rx="14" fill={RAISED} stroke={FG} strokeOpacity=".12" />
        <rect x="56" y="16" width="108" height="40" rx="9" fill={grad} />
        <circle cx="72" cy="36" r="9" fill="#fff" opacity=".9" />
        <rect x="66" y="32" width="12" height="7" rx="3.5" fill={PINK} />
        <text x="86" y="34" fontSize="8" fontWeight="800" fill="#fff">
          Metformin 500mg
        </text>
        <text x="86" y="45" fontSize="6.8" fontWeight="600" fill="#fff" opacity=".85">
          8:00 AM · Today
        </text>
        {[
          { y: 64, t: 'Vitamin D' },
          { y: 80, t: 'Aspirin 75mg' },
        ].map((row, i) => (
          <g key={row.y}>
            <text x="58" y={row.y + 6} fontSize="7.4" fontWeight="700" fill={FG} opacity=".7">
              {row.t}
            </text>
            <rect x="136" y={row.y - 3} width="22" height="12" rx="6" fill={i === 0 ? MINT : FG} opacity={i === 0 ? 1 : 0.18} />
            <motion.circle
              cy={row.y + 3}
              r="4.5"
              fill="#fff"
              initial={{ cx: 142 }}
              animate={reduce ? { cx: i === 0 ? 152 : 142 } : { cx: i === 0 ? [142, 152, 152, 142] : [142, 142, 152, 152] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            />
          </g>
        ))}
        <rect x="58" y="96" width="104" height="15" rx="7.5" fill={MINT} />
        <text x="110" y="106.5" textAnchor="middle" fontSize="8" fontWeight="800" fill="#fff">
          Taken
        </text>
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

/** Prototype (Medely): tap Taken on the reminder, a connector flows, the dose is checked off. */
function Prototype({ reduce }: { reduce: boolean }) {
  return (
    <>
      {[34, 134].map((x, i) => (
        <g key={x}>
          <rect x={x} y="10" width="54" height="106" rx="10" fill={RAISED} stroke={FG} strokeOpacity=".5" strokeWidth="2" />
          <rect x={x + 7} y="20" width="40" height="20" rx="4" fill={i === 0 ? ACCENT : MINT} opacity=".9" />
          {i === 0 ? (
            <text x={x + 27} y="33" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#fff">
              8:00 AM
            </text>
          ) : (
            <path d={`M${x + 19} 30 l5 5 l10 -10`} fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          )}
          {[48, 56, 64].map((y) => (
            <rect key={y} x={x + 7} y={y} width="34" height="4" rx="2" fill={FG} opacity=".2" />
          ))}
          <rect x={x + 7} y="90" width="40" height="14" rx="7" fill={i === 0 ? MINT : FG} opacity={i === 0 ? 1 : 0.15} />
          <text x={x + 27} y="99.5" textAnchor="middle" fontSize="6.8" fontWeight="800" fill={i === 0 ? '#fff' : FG} opacity={i === 0 ? 1 : 0.6}>
            {i === 0 ? 'Taken' : 'Done'}
          </text>
        </g>
      ))}
      <motion.path
        d="M84 97 C 110 97, 108 30, 134 30"
        fill="none"
        stroke={ACCENT}
        strokeWidth="2.5"
        strokeDasharray="5 5"
        animate={reduce ? undefined : { strokeDashoffset: [0, -40] }}
        transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
      />
      <path d="M128 25 L 135 30 L 128 35" fill="none" stroke={ACCENT} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {!reduce ? (
        <motion.circle cx="61" cy="97" fill={MINT} animate={{ r: [3, 16], opacity: [0.7, 0] }} transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 0.4 }} />
      ) : null}
    </>
  );
}

/** Testing (Medely): before-and-after bars rise — task completion 58% → 75%, satisfaction 32% → 80%. */
function Testing() {
  const grad = useGrad();
  const groups = [
    { x: 30, label: 'Task completion', before: 58, after: 75 },
    { x: 124, label: 'Satisfaction', before: 32, after: 80 },
  ];
  const base = 100;
  const k = 0.82;
  return (
    <>
      <line x1="16" y1={base} x2="204" y2={base} stroke={FG} strokeOpacity=".2" strokeWidth="2" />
      {groups.map((g, gi) => (
        <g key={g.label}>
          {[g.before, g.after].map((v, i) => {
            const h = v * k;
            const x = g.x + i * 34;
            return (
              <g key={i}>
                <motion.rect
                  x={x}
                  y={base - h}
                  width="26"
                  height={h}
                  rx="5"
                  fill={i === 1 ? grad : FG}
                  opacity={i === 1 ? 1 : 0.22}
                  style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={VIEW}
                  transition={{ delay: 0.15 + gi * 0.3 + i * 0.2, duration: 0.8, ease }}
                />
                <motion.text
                  x={x + 13}
                  y={base - h - 5}
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="800"
                  fill={FG}
                  opacity={i === 1 ? 1 : 0.55}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: i === 1 ? 1 : 0.55 }}
                  viewport={VIEW}
                  transition={{ delay: 0.9 + gi * 0.3 + i * 0.2 }}
                >
                  {v}%
                </motion.text>
              </g>
            );
          })}
          <text x={g.x + 30} y={base + 14} textAnchor="middle" fontSize="7.6" fontWeight="700" fill={FG} opacity=".6">
            {g.label}
          </text>
        </g>
      ))}
    </>
  );
}

/** AI-assisted product development: a design screen flows through an AI spark into working code. */
function AIBuild({ reduce }: { reduce: boolean }) {
  const grad = useGrad();
  return (
    <>
      {/* the design */}
      <motion.g initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={VIEW} transition={{ duration: 0.5, ease }}>
        <rect x="14" y="14" width="54" height="98" rx="10" fill={RAISED} stroke={FG} strokeOpacity=".5" strokeWidth="2" />
        <rect x="21" y="24" width="40" height="18" rx="4" fill={grad} />
        <rect x="21" y="50" width="30" height="4" rx="2" fill={FG} opacity=".25" />
        <rect x="21" y="58" width="36" height="4" rx="2" fill={FG} opacity=".18" />
        <rect x="21" y="88" width="40" height="12" rx="6" fill={MINT} />
      </motion.g>
      {/* the flow */}
      <motion.path
        d="M72 63 C 86 63, 92 63, 100 63 M 120 63 C 128 63, 134 63, 146 63"
        fill="none"
        stroke={ACCENT}
        strokeWidth="2.5"
        strokeDasharray="5 5"
        animate={reduce ? undefined : { strokeDashoffset: [0, -40] }}
        transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
      />
      <path d="M140 58 L147 63 L140 68" fill="none" stroke={ACCENT} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* the AI spark */}
      <motion.g
        animate={reduce ? undefined : { rotate: [0, 90, 180], scale: [1, 1.15, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
      >
        <path d="M110 49 C 111 58, 115 62, 124 63 C 115 64, 111 68, 110 77 C 109 68, 105 64, 96 63 C 105 62, 109 58, 110 49 Z" fill={WARM} />
      </motion.g>
      <text x="110" y="96" textAnchor="middle" fontSize="8" fontWeight="800" fill={FG} opacity=".6">
        AI
      </text>
      {/* the code */}
      <motion.g initial={{ opacity: 0, x: 10 }} whileInView={{ opacity: 1, x: 0 }} viewport={VIEW} transition={{ delay: 0.3, duration: 0.5, ease }}>
        <rect x="150" y="24" width="60" height="78" rx="8" fill="#14162e" stroke="#fff" strokeOpacity=".12" />
        {[0, 1, 2].map((d) => (
          <circle key={d} cx={158 + d * 6} cy="31" r="2" fill={[PINK, WARM, MINT][d]} />
        ))}
        <text x="157" y="48" fontSize="8.5" fontWeight="800" fill={MINT}>
          {'</>'}
        </text>
        {[
          { y: 56, w: 40, c: ACCENT },
          { y: 64, w: 30, c: PINK },
          { y: 72, w: 44, c: '#fff' },
          { y: 80, w: 24, c: WARM },
          { y: 88, w: 36, c: '#fff' },
        ].map((l, i) => (
          <motion.rect
            key={l.y}
            x="157"
            y={l.y}
            height="3.5"
            rx="1.75"
            fill={l.c}
            opacity=".75"
            initial={{ width: 0 }}
            whileInView={{ width: l.w }}
            viewport={VIEW}
            transition={{ delay: 0.8 + i * 0.25, duration: 0.45 }}
          />
        ))}
      </motion.g>
    </>
  );
}

const SCENES = [Research, Storytelling, Journey, Architecture, Wireframes, HighFidelity, Prototype, Testing, AIBuild];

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
