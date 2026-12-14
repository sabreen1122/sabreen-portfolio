import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { Layers, MousePointer2 } from 'lucide-react';
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';

const ease = [0.22, 1, 0.36, 1] as const;

const LAYERS = [
  { name: 'Grid', color: '#6c4cf1' },
  { name: 'Wireframe', color: '#94a3b8' },
  { name: 'Visual design', color: '#e0579f' },
  { name: 'Prototype', color: '#10b981' },
] as const;

/* ───────── Layer artwork (a landscape web layout, drawn four ways) ───────── */

function GridLayer() {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-[18px] border border-[#6c4cf1]/40 bg-[#6c4cf1]/[0.07]">
      <div className="absolute inset-x-[6%] inset-y-0 grid grid-cols-12 gap-[3%]">
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} className="bg-[#6c4cf1]/[0.14]" />
        ))}
      </div>
      <div className="absolute inset-0 [background-image:linear-gradient(to_bottom,rgb(108_76_241/0.25)_1px,transparent_1px)] [background-size:100%_12px]" />
    </div>
  );
}

function WireLayer() {
  const box = 'rounded-md border-[1.5px] border-dashed border-[#94a3b8]';
  return (
    <div className="absolute inset-0 rounded-[18px] border-[1.5px] border-dashed border-[#94a3b8] bg-white/50 p-[6%] dark:bg-white/[0.06]">
      <div className={`flex h-[11%] items-center gap-[4%] px-[3%] ${box}`}>
        <span className="size-2.5 rounded-full bg-[#94a3b8]" />
        <span className="h-1.5 w-[14%] rounded bg-[#cbd5e1]" />
        <span className="ml-auto h-1.5 w-[30%] rounded bg-[#cbd5e1]" />
      </div>
      <div className={`relative mt-[5%] h-[38%] ${box}`}>
        <svg className="absolute inset-0 size-full text-[#94a3b8]/60" preserveAspectRatio="none" aria-hidden>
          <line x1="0" y1="0" x2="100%" y2="100%" stroke="currentColor" />
          <line x1="100%" y1="0" x2="0" y2="100%" stroke="currentColor" />
        </svg>
      </div>
      <div className="mt-[5%] grid h-[30%] grid-cols-3 gap-[4%]">
        {[0, 1, 2].map((i) => (
          <div key={i} className={box} />
        ))}
      </div>
    </div>
  );
}

function VisualLayer() {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-[18px] bg-white p-[6%] shadow-[0_30px_60px_-20px_rgb(224_87_159/0.45)] dark:bg-[#151b35]">
      <div className="flex h-[11%] items-center gap-[4%] px-[2%]">
        <span className="size-3 rounded-full bg-gradient-to-br from-[#6c4cf1] to-[#e0579f]" />
        <span className="h-1.5 w-[14%] rounded bg-ink/70 dark:bg-white/70" />
        <span className="ml-auto flex w-[34%] justify-between">
          {[0, 1, 2].map((i) => (
            <span key={i} className="h-1.5 w-[26%] rounded bg-ink/25 dark:bg-white/30" />
          ))}
        </span>
      </div>
      <div className="relative mt-[5%] flex h-[38%] flex-col justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#6c4cf1] via-[#8a5cf6] to-[#e0579f] px-[6%]">
        <span className="h-2 w-[55%] rounded bg-white" />
        <span className="mt-[4%] h-1.5 w-[38%] rounded bg-white/70" />
        <span className="mt-[7%] h-3.5 w-[24%] rounded-full bg-white" />
        <span aria-hidden className="absolute -top-6 -right-4 size-20 rounded-full bg-[#f0a23b]/60 blur-lg" />
      </div>
      <div className="mt-[5%] grid h-[30%] grid-cols-3 gap-[4%]">
        {['#ecfdf5', '#fff7ed', '#eef2ff'].map((c, i) => (
          <div key={c} className="rounded-lg p-[10%] dark:!bg-white/[0.06]" style={{ background: c }}>
            <span className="block size-3 rounded-md" style={{ background: ['#10b981', '#f0a23b', '#6366f1'][i] }} />
            <span className="mt-[18%] block h-1 w-[80%] rounded bg-ink/40 dark:bg-white/40" />
            <span className="mt-[10%] block h-1 w-[55%] rounded bg-ink/20 dark:bg-white/25" />
          </div>
        ))}
      </div>
    </div>
  );
}

function PrototypeLayer({ reduce }: { reduce: boolean }) {
  return (
    <div className="absolute inset-0 rounded-[18px] border-[1.5px] border-[#10b981]/60 p-[6%]">
      {/* hotspots */}
      <div className="absolute top-[42%] left-[9%] h-[9%] w-[22%] rounded-full border-2 border-[#10b981] bg-[#10b981]/15" />
      <div className="absolute right-[6%] bottom-[6%] h-[30%] w-[27%] rounded-lg border-2 border-[#10b981] bg-[#10b981]/10" />
      {/* link */}
      <svg className="absolute inset-0 size-full overflow-visible" viewBox="0 0 100 75" preserveAspectRatio="none" aria-hidden>
        <motion.path
          d="M31 37 C 60 34, 66 42, 80 52"
          fill="none"
          stroke="#10b981"
          strokeWidth="0.9"
          strokeDasharray="2.5 2"
          animate={reduce ? undefined : { strokeDashoffset: [0, -18] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
        />
        <circle cx="80" cy="52" r="1.6" fill="#10b981" />
      </svg>
      {/* tap */}
      <span className="absolute top-[46.5%] left-[20%] grid -translate-x-1/2 -translate-y-1/2 place-items-center">
        {!reduce ? (
          <motion.span
            className="absolute size-5 rounded-full bg-[#10b981]"
            animate={{ scale: [0.4, 2.4], opacity: [0.7, 0] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
        ) : null}
        <span className="size-2.5 rounded-full border-2 border-white bg-[#10b981]" />
      </span>
    </div>
  );
}

/* ───────── Satellites ───────── */

function Satellite({ className, delay, children, float = 10 }: { className: string; delay: number; children: ReactNode; float?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={`absolute z-20 ${className}`}
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: false, amount: 0.3 }}
      transition={{ duration: 0.9, delay, ease }}
    >
      <motion.div
        animate={reduce ? undefined : { y: [0, -float, 0] }}
        transition={{ duration: 5 + delay * 2, repeat: Infinity, ease: 'easeInOut' }}
        className="rounded-2xl border border-white/60 bg-white/70 p-3 shadow-[0_18px_40px_-18px_rgb(16_22_46/0.35)] backdrop-blur-xl dark:border-white/10 dark:bg-[#1a2042]/70"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/**
 * Hero illustration: a design "exploded" into its layers — grid, wireframe, visual
 * design and prototype links — floating apart and settling back together in 3D, with
 * collaborator cursors and design tools orbiting it. Tilts toward the pointer.
 */
export function HeroCanvas() {
  const reduce = useReducedMotion() ?? false;
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(2);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-12, 12]), { stiffness: 110, damping: 18 });
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), { stiffness: 110, damping: 18 });

  useEffect(() => {
    if (reduce) return;
    const t = window.setInterval(() => setActive((i) => (i + 1) % LAYERS.length), 2200);
    return () => window.clearInterval(t);
  }, [reduce]);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== 'mouse' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const activeLayer = LAYERS[active]!;

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="relative mx-auto aspect-square w-full max-w-[36rem] [perspective:1400px]"
      role="img"
      aria-label="An animated illustration of a web design pulled apart into its layers: layout grid, wireframe, visual design and prototype links"
    >
      {/* Glow core */}
      <div aria-hidden className="absolute inset-[14%] rounded-full">
        <div className="hero-orb absolute inset-0 rounded-full opacity-75 blur-3xl dark:opacity-60" />
      </div>

      {/* Orbit rings */}
      <div aria-hidden className="absolute inset-[4%] rounded-full border border-accent/15" />
      <div aria-hidden className="orbit absolute inset-[4%] rounded-full">
        <span className="absolute top-0 left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_18px_4px] shadow-accent/60" />
      </div>
      <div aria-hidden className="absolute inset-[-5%] rounded-full border border-dashed border-warm/25" />
      <div aria-hidden className="orbit-rev absolute inset-[-5%] rounded-full">
        <span className="absolute bottom-[14%] left-[7%] size-2.5 rounded-full bg-warm shadow-[0_0_16px_4px] shadow-warm/60" />
      </div>

      {/* Tilting scene */}
      <motion.div style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }} className="absolute inset-0 grid place-items-center">
        {/* Floor glow under the stack */}
        <motion.div
          aria-hidden
          className="absolute top-[66%] left-1/2 h-[18%] w-[58%] -translate-x-1/2 rounded-[50%] bg-accent/40 blur-2xl"
          animate={reduce ? undefined : { opacity: [0.45, 0.8, 0.45], scaleX: [0.9, 1.05, 0.9] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Exploded layer stack (isometric) */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 1.1, delay: 0.3, ease }}
          className="relative aspect-[4/3] w-[60%] sm:w-[54%]"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <div className="absolute inset-0" style={{ transformStyle: 'preserve-3d', transform: 'translate(3%, 20%) rotateX(56deg) rotateZ(-36deg)' }}>
          {LAYERS.map((layer, i) => {
            const isActive = i === active;
            return (
              <motion.div
                key={layer.name}
                className="absolute inset-0"
                style={{ transformStyle: 'preserve-3d' }}
                initial={{ z: 0, opacity: 0 }}
                animate={
                  reduce
                    ? { z: i * 42, opacity: 1 }
                    : { z: [i * 18, i * 48, i * 48, i * 18], opacity: 1 }
                }
                transition={
                  reduce
                    ? { duration: 0.6, delay: 0.4 + i * 0.12 }
                    : {
                        z: { duration: 7, repeat: Infinity, ease: 'easeInOut', times: [0, 0.35, 0.7, 1], delay: 0.6 },
                        opacity: { duration: 0.6, delay: 0.4 + i * 0.12 },
                      }
                }
              >
                <div
                  className="absolute inset-0 rounded-[18px] transition-[box-shadow] duration-700"
                  style={{
                    boxShadow: isActive
                      ? `0 0 0 2px ${layer.color}, 0 0 40px 4px color-mix(in oklab, ${layer.color} 55%, transparent)`
                      : '0 0 0 0 transparent',
                  }}
                />
                {i === 0 ? <GridLayer /> : i === 1 ? <WireLayer /> : i === 2 ? <VisualLayer /> : <PrototypeLayer reduce={reduce} />}
                {/* Layer tag */}
                <span
                  className="absolute -top-3 -left-2 rounded-md px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-white shadow-md transition-transform duration-500"
                  style={{ background: layer.color, transform: isActive ? 'scale(1.12)' : 'scale(1)' }}
                >
                  {String(i + 1).padStart(2, '0')} {layer.name}
                </span>
              </motion.div>
            );
          })}
          </div>
        </motion.div>

        {/* Layers panel */}
        <Satellite className="top-[2%] left-0 origin-top-left scale-[0.6] sm:top-[4%] sm:scale-100" delay={0.6}>
          <p className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold tracking-wide text-ink/60 uppercase dark:text-white/60">
            <Layers className="size-3" aria-hidden /> Layers
          </p>
          <ul className="space-y-1">
            {[...LAYERS].reverse().map((l) => {
              const on = l.name === activeLayer.name;
              return (
                <li
                  key={l.name}
                  className={`flex items-center gap-2 rounded-md px-2 py-1 text-[11px] font-medium transition-colors duration-500 ${
                    on ? 'bg-accent/15 text-ink dark:text-white' : 'text-ink/55 dark:text-white/55'
                  }`}
                >
                  <span className="size-2 rounded-sm" style={{ background: l.color }} />
                  {l.name}
                </li>
              );
            })}
          </ul>
        </Satellite>

        {/* Colour */}
        <Satellite className="bottom-[12%] left-[2%] hidden sm:block" delay={0.8} float={8}>
          <p className="mb-2 text-[10px] font-semibold tracking-wide text-ink/60 uppercase dark:text-white/60">Colour</p>
          <div className="flex -space-x-1.5">
            {['#6c4cf1', '#e0579f', '#f0a23b', '#10b981', '#10162e'].map((c, i) => (
              <motion.span
                key={c}
                className="size-6 rounded-full ring-2 ring-white dark:ring-[#1a2042]"
                style={{ background: c }}
                animate={reduce ? undefined : { y: [0, -4, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.15, repeatDelay: 2 }}
              />
            ))}
          </div>
        </Satellite>

        {/* Pen path */}
        <Satellite className="top-[2%] right-0 origin-top-right scale-[0.72] sm:top-[4%] sm:right-[2%] sm:scale-100" delay={1} float={12}>
          <svg width="96" height="56" viewBox="0 0 96 56" fill="none" aria-hidden>
            <motion.path
              d="M6 46 C 26 4, 52 4, 60 28 S 84 54, 90 12"
              stroke="url(#pen)"
              strokeWidth="3"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2.2, ease: 'easeInOut', repeat: reduce ? 0 : Infinity, repeatType: 'reverse', repeatDelay: 0.8 }}
            />
            {[
              [6, 46],
              [60, 28],
              [90, 12],
            ].map(([x, y]) => (
              <rect key={`${x}-${y}`} x={x! - 3.5} y={y! - 3.5} width="7" height="7" rx="1.5" fill="white" stroke="#6c4cf1" strokeWidth="1.5" />
            ))}
            <defs>
              <linearGradient id="pen" x1="0" x2="96" y1="0" y2="0" gradientUnits="userSpaceOnUse">
                <stop stopColor="#6c4cf1" />
                <stop offset="1" stopColor="#e0579f" />
              </linearGradient>
            </defs>
          </svg>
        </Satellite>

        {/* Type */}
        <Satellite className="right-[0%] bottom-[14%] hidden sm:block" delay={1.2} float={9}>
          <div className="flex items-end gap-3">
            <span className="font-display text-4xl leading-none font-extrabold text-ink dark:text-white">Aa</span>
            <div className="space-y-0.5 pb-0.5 text-[10px] leading-tight text-ink/60 dark:text-white/60">
              <p className="font-semibold text-ink dark:text-white">Bricolage</p>
              <p>H1 · 48 / 52</p>
            </div>
          </div>
        </Satellite>

        {/* Now editing chip */}
        <div className="absolute bottom-[3%] left-1/2 z-20 -translate-x-1/2">
          <AnimatePresence mode="wait">
            <motion.span
              key={activeLayer.name}
              initial={{ opacity: 0, y: 8, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.92 }}
              transition={{ duration: 0.35, ease }}
              className="inline-flex items-center gap-2 rounded-full bg-ink px-3.5 py-1.5 text-[11px] font-semibold whitespace-nowrap text-white shadow-[0_12px_30px_-8px_rgb(16_22_46/0.6)] dark:bg-white dark:text-ink"
            >
              <span className="size-2 rounded-full" style={{ background: activeLayer.color, boxShadow: `0 0 10px ${activeLayer.color}` }} />
              Editing · {activeLayer.name}
            </motion.span>
          </AnimatePresence>
        </div>

        {/* Collaborator cursors */}
        <motion.div
          aria-hidden
          className="absolute top-[56%] left-[58%] z-30"
          animate={reduce ? undefined : { x: [0, -60, -10, 50, 0], y: [0, 40, 90, 30, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        >
          <MousePointer2 className="size-5 fill-[#e0579f] text-white drop-shadow" />
          <span className="ml-4 inline-block rounded-full rounded-tl-none bg-[#e0579f] px-2.5 py-1 text-[11px] font-semibold text-white shadow-lg">
            Sabreen
          </span>
        </motion.div>
        <motion.div
          aria-hidden
          className="absolute top-[34%] left-[38%] z-30"
          animate={reduce ? undefined : { x: [0, 50, 100, 30, 0], y: [0, -10, 30, 50, 0] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        >
          <MousePointer2 className="size-5 fill-[#10b981] text-white drop-shadow" />
          <span className="ml-4 inline-block rounded-full rounded-tl-none bg-[#10b981] px-2.5 py-1 text-[11px] font-semibold text-white shadow-lg">
            You
          </span>
        </motion.div>
      </motion.div>
    </div>
  );
}
