import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';

/**
 * About-section visual: a phone screen pulled apart into its design layers in 3D.
 * Every few seconds the layers lift off one another (grid → wireframe → visual design →
 * interaction) in an isometric view, then drop back together into the finished screen.
 * The whole stack leans toward the pointer. Reduced motion: a still, slightly tilted phone.
 */

const W = 220; // layer width (px)
const H = 420; // layer height (px)

type Mode = 'exploded' | 'assembled';

export function LayerStack3D() {
  const reduce = useReducedMotion();
  const [mode, setMode] = useState<Mode>(reduce ? 'assembled' : 'exploded');
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduce) return;
    const t = window.setInterval(() => setMode((m) => (m === 'exploded' ? 'assembled' : 'exploded')), 3800);
    return () => window.clearInterval(t);
  }, [reduce]);

  // pointer lean
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const lx = useSpring(px, { stiffness: 90, damping: 16 });
  const ly = useSpring(py, { stiffness: 90, damping: 16 });
  const leanY = useTransform(lx, [-0.5, 0.5], [-12, 12]);
  const leanX = useTransform(ly, [-0.5, 0.5], [10, -10]);
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== 'mouse' || !box.current) return;
    const r = box.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    px.set(0);
    py.set(0);
  };

  const exploded = mode === 'exploded';
  const ease = [0.65, 0, 0.35, 1] as const;
  const sceneT = { duration: 1.4, ease };
  const gap = exploded ? 92 : 0;

  return (
    <div
      ref={box}
      role="img"
      aria-label="Illustration: a phone screen separating into its design layers — grid, wireframe, visual design and interaction — and then coming back together"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="layer3d relative mx-auto grid h-[30rem] w-full place-items-center sm:h-[32rem]"
    >
      {/* soft floor shadow */}
      <motion.div
        aria-hidden
        className="absolute bottom-6 left-1/2 h-10 w-56 -translate-x-1/2 rounded-[50%] bg-[rgb(16_22_46/0.35)] blur-2xl dark:bg-black/70"
        animate={{ scaleX: exploded ? 1.35 : 0.9, opacity: exploded ? 0.55 : 0.8 }}
        transition={sceneT}
      />

      <motion.div style={{ rotateX: leanX, rotateY: leanY, transformStyle: 'preserve-3d' }} className="relative">
        <motion.div
          className="relative"
          style={{ width: W, height: H, transformStyle: 'preserve-3d' }}
          initial={false}
          animate={
            exploded
              ? { rotateX: 58, rotateZ: -36, scale: 0.74, y: 44 }
              : { rotateX: 8, rotateZ: 0, scale: 0.96, y: 0 }
          }
          transition={sceneT}
        >
          <Layer z={0} label="Grid" tone="#64748b" exploded={exploded} t={sceneT}>
            <GridLayer exploded={exploded} />
          </Layer>
          <Layer z={gap} label="Wireframe" tone="#94a3b8" exploded={exploded} t={sceneT} delay={0.05} hideAssembled plate>
            <WireLayer />
          </Layer>
          <Layer z={gap * 2} label="Visual design" tone="#7c5cff" exploded={exploded} t={sceneT} delay={0.1} plate>
            <VisualLayer />
          </Layer>
          <Layer z={gap * 3} label="Interaction" tone="#e0579f" exploded={exploded} t={sceneT} delay={0.15}>
            <InteractionLayer exploded={exploded} />
          </Layer>
        </motion.div>
      </motion.div>

      {/* caption that names the moment */}
      <motion.p
        aria-hidden
        className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-full border border-line bg-raised/90 px-3 py-1 text-xs font-semibold whitespace-nowrap text-muted shadow-sm backdrop-blur"
        key={mode}
        initial={reduce ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.5 }}
      >
        {exploded ? 'Every screen, layer by layer' : 'One simple screen ✨'}
      </motion.p>
    </div>
  );
}

function Layer({
  z,
  label,
  tone,
  exploded,
  t,
  delay = 0,
  plate,
  hideAssembled,
  children,
}: {
  z: number;
  label: string;
  tone: string;
  exploded: boolean;
  t: { duration: number; ease: readonly [number, number, number, number] };
  delay?: number;
  plate?: boolean;
  hideAssembled?: boolean;
  children: ReactNode;
}) {
  return (
    <motion.div
      className="absolute inset-0 rounded-[1.9rem]"
      style={{ transformStyle: 'preserve-3d' }}
      initial={false}
      animate={{ z, opacity: hideAssembled && !exploded ? 0 : 1 }}
      transition={{ ...t, delay: exploded ? delay : 0.15 - delay, opacity: { duration: 0.5, delay: exploded ? 0 : 0.7 } }}
    >
      {/* a thin glass sheet, so each layer reads as its own plane while apart */}
      {plate ? (
        <motion.div
          aria-hidden
          className="layer3d-plate absolute inset-0 rounded-[1.9rem]"
          initial={false}
          animate={{ opacity: exploded ? 1 : 0 }}
          transition={{ duration: 0.6, delay: exploded ? 0.2 : 0 }}
        />
      ) : null}
      {children}
      {/* name tag, only while the layers are apart */}
      <motion.span
        className="absolute top-1/2 -left-3 -translate-x-full -translate-y-1/2 rounded-full px-2.5 py-1 text-[0.65rem] font-bold whitespace-nowrap text-white shadow-md"
        style={{ background: tone }}
        initial={false}
        animate={{ opacity: exploded ? 1 : 0, x: exploded ? 0 : 10 }}
        transition={{ duration: 0.4, delay: exploded ? 0.9 + delay : 0 }}
      >
        {label}
      </motion.span>
    </motion.div>
  );
}

/* ───────── the four layers ───────── */

function GridLayer({ exploded }: { exploded: boolean }) {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-[1.9rem] border-[6px] border-[#10162e] bg-white shadow-[0_30px_60px_-24px_rgb(16_22_46/0.55)] dark:bg-[#f6f6fb]">
      <div className="mx-auto mt-2 h-1.5 w-14 rounded-full bg-[#10162e]/80" />
      {/* layout grid: columns and an 8-pt baseline, hidden once the screen is assembled */}
      <motion.div className="absolute inset-0" initial={false} animate={{ opacity: exploded ? 1 : 0 }} transition={{ duration: 0.5, delay: exploded ? 0 : 0.8 }}>
        <div className="absolute inset-x-3 top-6 bottom-3 grid grid-cols-4 gap-2 opacity-70">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="rounded-sm bg-[#ffd6e4]/60" />
          ))}
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(rgb(124_92_255/0.12)_1px,transparent_1px)] [background-size:100%_12px]" />
      </motion.div>
    </div>
  );
}

function WireLayer() {
  const bar = 'rounded bg-[#d9dbe6]';
  return (
    <div className="absolute inset-x-4 top-8 bottom-5 space-y-3">
      <div className="flex items-center justify-between">
        <div className={`${bar} h-3 w-20`} />
        <div className="size-6 rounded-full border-2 border-dashed border-[#b7bacb]" />
      </div>
      <div className="h-24 rounded-xl border-2 border-dashed border-[#b7bacb] bg-white/40" />
      <div className="flex gap-1.5">
        <div className={`${bar} h-5 w-14 rounded-full`} />
        <div className={`${bar} h-5 w-10 rounded-full`} />
        <div className={`${bar} h-5 w-14 rounded-full`} />
      </div>
      {[0, 1].map((i) => (
        <div key={i} className="flex items-center gap-2 rounded-lg border border-dashed border-[#b7bacb] bg-white/40 p-2">
          <div className="size-7 rounded-md bg-[#d9dbe6]" />
          <div className="flex-1 space-y-1">
            <div className={`${bar} h-2 w-3/4`} />
            <div className={`${bar} h-2 w-1/2`} />
          </div>
        </div>
      ))}
    </div>
  );
}

function VisualLayer() {
  return (
    <div className="absolute inset-x-4 top-8 bottom-5 space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-[0.8rem] font-bold text-[#10162e]">Good morning ☀️</p>
        <div className="size-6 rounded-full bg-gradient-to-br from-[#6c4cf1] to-[#e0579f] shadow-md" />
      </div>
      <div className="relative h-24 overflow-hidden rounded-xl bg-gradient-to-br from-[#6c4cf1] via-[#a34fd6] to-[#e0579f] p-3 text-white shadow-[0_14px_28px_-12px_rgb(108_76_241/0.7)]">
        <p className="text-[0.6rem] font-semibold opacity-80">Next up</p>
        <p className="text-[0.95rem] leading-tight font-bold">Design review</p>
        <p className="text-[0.6rem] opacity-80">2:00 PM · Today</p>
        <span className="absolute -right-4 -bottom-6 size-20 rounded-full bg-white/20" />
        <span className="absolute top-2 right-8 size-6 rounded-full bg-white/15" />
      </div>
      <div className="flex gap-1.5">
        <span className="rounded-full bg-[#efeaff] px-2.5 py-1 text-[0.6rem] font-semibold text-[#5a3fd6]">Research</span>
        <span className="rounded-full bg-[#ffe6f1] px-2.5 py-1 text-[0.6rem] font-semibold text-[#b8306f]">UI</span>
        <span className="rounded-full bg-[#fff1dc] px-2.5 py-1 text-[0.6rem] font-semibold text-[#93560b]">Prototype</span>
      </div>
      {[
        { c: '#14b38a', t: 'User interviews', s: '5 done' },
        { c: '#f0a23b', t: 'Wireframes', s: 'In review' },
      ].map((r) => (
        <div key={r.t} className="flex items-center gap-2 rounded-lg bg-[#f5f5f9] p-2 shadow-[0_1px_0_rgb(16_22_46/0.04)]">
          <div className="grid size-7 place-items-center rounded-md text-[0.65rem] font-bold text-white" style={{ background: r.c }}>
            ✓
          </div>
          <div className="flex-1">
            <p className="text-[0.65rem] font-semibold text-[#10162e]">{r.t}</p>
            <p className="text-[0.55rem] text-[#6b7088]">{r.s}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function InteractionLayer({ exploded }: { exploded: boolean }) {
  return (
    <div className="absolute inset-0">
      {/* translucent sheet so the top layer reads as glass when apart */}
      <motion.div
        className="absolute inset-0 rounded-[1.9rem] border border-white/60 bg-white/10 backdrop-blur-[1px]"
        initial={false}
        animate={{ opacity: exploded ? 1 : 0 }}
        transition={{ duration: 0.6 }}
      />
      {/* primary button */}
      <div className="absolute inset-x-4 bottom-5 grid h-9 place-items-center rounded-xl bg-[#10162e] text-[0.7rem] font-semibold text-white shadow-[0_12px_24px_-10px_rgb(16_22_46/0.7)]">
        Ship it →
      </div>
      {/* tap ripple + cursor on the button */}
      <span className="layer3d-ripple absolute bottom-[1.85rem] left-[58%] size-6 rounded-full border-2 border-[#e0579f]" />
      <svg aria-hidden viewBox="0 0 24 24" className="absolute bottom-[1.2rem] left-[60%] size-5 drop-shadow">
        <path d="M3 2l7 19 2.6-7.8L20 10.6z" fill="#e0579f" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
      {/* comment pin */}
      <div className="absolute top-[7.6rem] -right-5 flex items-center gap-1.5 rounded-2xl rounded-bl-sm bg-[#10162e] px-2.5 py-1.5 text-[0.62rem] font-semibold text-white shadow-lg">
        <span className="grid size-4 place-items-center rounded-full bg-[#f0a23b] text-[0.5rem]">S</span>
        Feels simple ✨
      </div>
    </div>
  );
}
