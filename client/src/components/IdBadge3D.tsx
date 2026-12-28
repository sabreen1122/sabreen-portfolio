import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { RotateCw } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { profile } from "../data/site";

/**
 * About-section visual: a realistic name badge hanging from a lanyard.
 * It sways on its own, leans toward the pointer, can be dragged and swings back like a
 * real card, and flips (tap or the Flip button) to show the back.
 * Reduced motion: no sway; dragging and flipping still work.
 */

const CARD_W = 236;
const CARD_H = 336;
const STRAP = 120; // strap length from the top of the box to the clip
const TOOLS = [
  "Figma",
  "FigJam",
  "Miro",
  "Maze",
  "Canva",
  "Claude",
  "ChatGPT",
  "HTML · CSS",
];
const CERTS = ["Ovi Design Academy", "IBM · Coursera", "CodeChef"];

export function IdBadge3D() {
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);
  const dragged = useRef(false);

  // drag offset of the card from where it hangs
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  // idle sway
  const sway = useMotionValue(0);
  useEffect(() => {
    if (reduce) return;
    const c = animate(sway, [-3.2, 3.2], {
      duration: 3.4,
      repeat: Infinity,
      repeatType: "mirror",
      ease: "easeInOut",
    });
    return () => c.stop();
  }, [reduce, sway]);

  // pointer lean
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const lean = { stiffness: 120, damping: 14 };
  const tiltY = useSpring(useTransform(px, [-0.5, 0.5], [-18, 18]), lean);
  const tiltX = useSpring(useTransform(py, [-0.5, 0.5], [12, -12]), lean);
  const flip = useSpring(0, { stiffness: 140, damping: 18 });
  useEffect(() => flip.set(flipped ? 180 : 0), [flipped, flip]);
  const rotateY = useTransform(
    [tiltY, flip],
    ([t = 0, f = 0]: number[]) => t + f,
  );

  // the card swings around the strap's top: dragging sideways turns it
  const swing = useTransform(
    [x, sway],
    ([dx = 0, s = 0]: number[]) => s - dx * 0.16,
  );
  const rotateZ = useSpring(swing, { stiffness: 160, damping: 10 });

  // light that slides across the laminate
  const glareX = useTransform(tiltY, [-18, 18], [10, 90]);
  const glareY = useTransform(tiltX, [12, -12], [10, 90]);
  const glare = useMotionTemplate`radial-gradient(240px circle at ${glareX}% ${glareY}%, rgb(255 255 255 / 0.55), transparent 60%)`;
  // the shadow on the wall moves the other way
  const shadowX = useTransform(tiltY, [-18, 18], [26, -26]);
  const shadowOffset = useTransform(
    [x, shadowX],
    ([a = 0, b = 0]: number[]) => a + b,
  );

  // strap path follows the card
  const cx = 200; // svg centre (viewBox width 400)
  const strap = useTransform(
    [x, y, rotateZ],
    ([dx = 0, dy = 0, r = 0]: number[]) => {
      const endX = cx + dx + Math.sin((r * Math.PI) / 180) * -6;
      const endY = STRAP + dy;
      const sag = 18 + Math.abs(dx) * 0.08;
      return `M ${cx - 16} 0 Q ${cx - 10 + dx * 0.45} ${endY * 0.55 + sag} ${endX - 9} ${endY} M ${cx + 16} 0 Q ${cx + 10 + dx * 0.45} ${endY * 0.55 + sag} ${endX + 9} ${endY}`;
    },
  );

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse" || !box.current) return;
    const r = box.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <div
      ref={box}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="badge3d relative mx-auto h-[35rem] w-full max-w-[25rem] select-none"
    >
      {/* lanyard */}
      <svg
        aria-hidden
        viewBox={`0 0 400 ${STRAP + 140}`}
        className="pointer-events-none absolute inset-x-0 top-0 z-0 w-full overflow-visible"
        style={{ height: STRAP + 140 }}
      >
        <defs>
          <linearGradient id="strap-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#6c4cf1" />
            <stop offset="0.55" stopColor="#c64fd6" />
            <stop offset="1" stopColor="#e0579f" />
          </linearGradient>
        </defs>
        <motion.path
          d={strap}
          fill="none"
          stroke="url(#strap-grad)"
          strokeWidth="13"
          strokeLinecap="round"
        />
        <motion.path
          d={strap}
          fill="none"
          stroke="rgb(255 255 255 / 0.55)"
          strokeWidth="1.4"
          strokeDasharray="5 6"
          strokeLinecap="round"
        />
      </svg>

      {/* wall shadow */}
      <motion.div
        aria-hidden
        className="absolute left-1/2 z-0 rounded-[1.6rem] bg-[rgb(16_22_46/0.28)] blur-2xl dark:bg-black/60"
        style={{
          top: STRAP + 34,
          width: CARD_W * 0.9,
          height: CARD_H * 0.9,
          marginLeft: -(CARD_W * 0.45),
          x: shadowOffset,
          y,
        }}
      />

      {/* the card */}
      <motion.div
        drag
        dragSnapToOrigin
        dragElastic={0.55}
        dragConstraints={{ left: -150, right: 150, top: -60, bottom: 90 }}
        dragTransition={{ bounceStiffness: 260, bounceDamping: 9 }}
        onDragStart={() => (dragged.current = true)}
        onDragEnd={() => window.setTimeout(() => (dragged.current = false), 60)}
        onTap={() => {
          if (!dragged.current) setFlipped((f) => !f);
        }}
        whileDrag={{ cursor: "grabbing" }}
        className="absolute left-1/2 z-10 cursor-grab touch-none"
        style={{
          top: STRAP - 6,
          width: CARD_W,
          marginLeft: -CARD_W / 2,
          x,
          y,
          rotate: rotateZ,
          transformOrigin: "50% 0%",
        }}
      >
        {/* metal clip */}
        <div
          aria-hidden
          className="mx-auto h-7 w-14 rounded-t-lg rounded-b-sm bg-gradient-to-b from-[#e9ebf2] via-[#b8bccb] to-[#8d92a6] shadow-[inset_0_1px_0_rgb(255_255_255/0.9),0_2px_4px_rgb(16_22_46/0.3)]"
        >
          <div className="mx-auto mt-1.5 h-2 w-7 rounded-full bg-[#6b7088]/70" />
        </div>

        <motion.div
          className="relative -mt-1"
          style={{
            width: CARD_W,
            height: CARD_H,
            rotateX: tiltX,
            rotateY,
            transformStyle: "preserve-3d",
            transformPerspective: 1100,
          }}
        >
          {/* FRONT */}
          <div className="badge3d-face absolute inset-0 overflow-hidden rounded-[1.4rem] bg-white text-[#10162e]">
            <div className="relative h-28 bg-gradient-to-br from-[#6c4cf1] via-[#a34fd6] to-[#e0579f]">
              <div className="mx-auto h-2.5 w-12 translate-y-3 rounded-full bg-white/80 shadow-inner" />
              <span className="absolute top-6 left-4 text-[0.6rem] font-bold tracking-[0.2em] text-white/85">
                PORTFOLIO PASS
              </span>
              <span className="absolute top-6 right-4 text-[0.6rem] font-bold tracking-[0.2em] text-white/85">
                2026
              </span>
              <svg
                aria-hidden
                viewBox="0 0 200 40"
                className="absolute inset-x-0 bottom-0 w-full text-white/15"
                fill="currentColor"
              >
                <path d="M0 30 C 40 10, 80 40, 120 22 S 180 8, 200 20 L200 40 L0 40Z" />
              </svg>
            </div>
            <div className="relative z-10 -mt-12 flex flex-col items-center px-5">
              <div className="grid size-24 place-items-center rounded-full bg-gradient-to-br from-[#6c4cf1] via-[#c64fd6] to-[#f0a23b] p-[3px] shadow-[0_14px_28px_-12px_rgb(108_76_241/0.8)]">
                <div className="relative size-full overflow-hidden rounded-full border-2 border-white bg-[#e9e6ef]">
                  <img
                    src="/images/about/sabreen.webp"
                    alt={`Photo of ${profile.name}`}
                    width={1040}
                    height={1300}
                    decoding="async"
                    draggable={false}
                    className="pointer-events-none absolute top-[-56%] left-[-32%] h-auto w-[158%] max-w-none select-none"
                  />
                </div>
              </div>
              <p className="mt-3 font-display text-xl leading-tight font-extrabold">
                {profile.name}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[#6c4cf1]">
                UI/UX Designer
              </p>
              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#e7f8ee] px-2.5 py-1 text-[0.65rem] font-bold text-[#14804a]">
                <span className="size-1.5 rounded-full bg-[#22c55e]" />
                OPEN TO WORK
              </span>
              <div className="mt-4 flex w-full items-end justify-between border-t border-dashed border-[#d9dbe6] pt-3">
                <div className="text-left">
                  <p className="text-[0.55rem] font-bold tracking-[0.16em] text-[#8a8fa6]">
                    ACCESS
                  </p>
                  <p className="text-[0.72rem] font-semibold">
                    Research · UI · Prototyping
                  </p>
                </div>
                {/* decorative barcode */}
                <svg
                  aria-hidden
                  viewBox="0 0 40 24"
                  className="h-6 w-10 text-[#10162e]"
                >
                  {[0, 3, 5, 9, 12, 14, 18, 21, 25, 27, 31, 34, 37].map(
                    (xx, i) => (
                      <rect
                        key={xx}
                        x={xx}
                        y="0"
                        width={i % 3 === 0 ? 2 : 1}
                        height="24"
                        fill="currentColor"
                      />
                    ),
                  )}
                </svg>
              </div>
            </div>
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-[1.4rem]"
              style={{ background: glare }}
            />
          </div>

          {/* BACK */}
          <div className="badge3d-face badge3d-back absolute inset-0 overflow-hidden rounded-[1.4rem] bg-[#10162e] p-5 text-white">
            <div className="mx-auto h-2.5 w-12 rounded-full bg-white/25" />
            <p className="mt-3 text-[0.6rem] font-bold tracking-[0.2em] text-white/60">
              TOOLKIT
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {TOOLS.map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-white/10 px-2 py-0.5 text-[0.65rem] font-semibold ring-1 ring-white/15"
                >
                  {t}
                </span>
              ))}
            </div>
            <p className="mt-3 text-[0.6rem] font-bold tracking-[0.2em] text-white/60">
              STUDYING
            </p>
            <p className="mt-1 text-[0.78rem] leading-snug font-semibold">
              {profile.education[0]?.title}
            </p>
            <p className="mt-3 text-[0.6rem] font-bold tracking-[0.2em] text-white/60">
              CERTIFIED BY
            </p>
            <ul className="mt-1 space-y-0.5 text-[0.7rem] text-white/85">
              {CERTS.map((c) => (
                <li key={c}>✦ {c}</li>
              ))}
            </ul>
            <p className="mt-3 border-t border-white/15 pt-2 font-hand text-lg leading-none text-[#f0a23b]">
              Users first, pixels second.
            </p>
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-[1.4rem] opacity-40"
              style={{ background: glare }}
            />
          </div>
        </motion.div>
      </motion.div>

      {/* flip control (keyboard and screen readers) */}
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
        className="absolute bottom-0 left-1/2 z-20 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-line bg-raised/90 px-3 py-1.5 text-xs font-semibold text-muted shadow-sm backdrop-blur hover:text-fg"
      >
        <RotateCw className="size-3.5" aria-hidden />
        {flipped ? "Show front" : "Flip my badge"}
      </button>
      <p className="sr-only">
        Name badge: {profile.name}, UI/UX Designer, open to work. Back of the
        badge lists tools {TOOLS.join(", ")}, studying{" "}
        {profile.education[0]?.title}, and certificates from {CERTS.join(", ")}.
      </p>
    </div>
  );
}
