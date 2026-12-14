import { motion, useReducedMotion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { useRef, useState, type CSSProperties, type ReactNode } from 'react';

const ease = [0.22, 1, 0.36, 1] as const;

/** A strip of washi tape. */
function Tape({ className, color = '#f9c74f' }: { className: string; color?: string }) {
  return (
    <span
      aria-hidden
      className={`absolute h-5 w-16 opacity-80 shadow-sm ${className}`}
      style={{
        background: `repeating-linear-gradient(45deg, ${color} 0 6px, color-mix(in oklab, ${color} 70%, #fff) 6px 12px)`,
        clipPath: 'polygon(3% 0, 97% 4%, 100% 100%, 0 96%)',
      }}
    />
  );
}

interface StickerProps {
  /** Position inside the board, in % of its size. */
  x: number;
  y: number;
  rotate: number;
  delay: number;
  z: number;
  onFront: () => void;
  bounds: React.RefObject<HTMLDivElement | null>;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/** Anything on the board: pops in, floats a little, and can be dragged (it comes to the front). */
function Sticker({ x, y, rotate, delay, z, onFront, bounds, className = '', style, children }: StickerProps) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      drag
      dragConstraints={bounds}
      dragElastic={0.18}
      dragMomentum={false}
      onPointerDown={onFront}
      whileHover={{ scale: 1.04, rotate: rotate * 0.4 }}
      whileDrag={{ scale: 1.1, rotate: 0, cursor: 'grabbing', boxShadow: '0 28px 50px -18px rgb(16 22 46 / 0.45)' }}
      initial={reduce ? false : { opacity: 0, scale: 0.4, rotate: rotate * 3 }}
      whileInView={{ opacity: 1, scale: 1, rotate }}
      viewport={{ once: false }}
      transition={{ type: 'spring', stiffness: 220, damping: 16, delay: reduce ? 0 : delay }}
      className={`absolute cursor-grab touch-none select-none ${className}`}
      style={{ left: `${x}%`, top: `${y}%`, zIndex: z, ...style }}
    >
      {children}
    </motion.div>
  );
}

const NOTE_SHADOW = 'shadow-[0_14px_26px_-14px_rgb(16_22_46/0.45),0_2px_0_0_rgb(16_22_46/0.06)]';

/**
 * About-section illustration: a playful sticker board you can rearrange.
 * Name tag, sticky-note mantras, a polaroid sketch, palette, type card and emoji stickers.
 */
export function StickerBoard() {
  const boardRef = useRef<HTMLDivElement>(null);
  const [order, setOrder] = useState<string[]>([]);
  const [round, setRound] = useState(0);
  const [touched, setTouched] = useState(false);

  const z = (id: string) => 10 + Math.max(0, order.indexOf(id));
  const front = (id: string) => () => {
    setTouched(true);
    setOrder((o) => [...o.filter((k) => k !== id), id]);
  };
  const tidy = () => {
    setOrder([]);
    setTouched(false);
    setRound((r) => r + 1);
  };

  const common = { bounds: boardRef };

  return (
    <div
      ref={boardRef}
      role="img"
      aria-label="Photo of Sabreen Banu, smiling, wearing glasses and a floral hijab, decorated with playful stickers: a 'Hello, my name is Sabreen' name tag, a sticky note saying 'Users first, pixels second', a colour palette, a type card and coffee, idea, palette and heart stickers. Visitors can drag the stickers around."
      className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-[#e9e6ef] text-ink"
    >
      {/* The photo */}
      <img
        src="/images/about/sabreen.webp"
        alt=""
        width={1040}
        height={1300}
        decoding="async"
        className="pointer-events-none absolute inset-0 size-full object-cover object-[45%_30%] select-none"
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#10162e]/35 via-transparent to-transparent" />

      {/* "that's me!" note */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute top-[24%] right-[4%] z-[9] flex flex-col items-end"
        initial={{ opacity: 0, x: 10 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: false }}
        transition={{ delay: 1.2, duration: 0.6, ease }}
      >
        <span className="rotate-[8deg] font-hand text-[1.9rem] leading-none text-white drop-shadow-[0_2px_6px_rgb(16_22_46/0.6)]">that&apos;s me!</span>
        <svg viewBox="0 0 70 50" className="mr-6 h-10 w-14 text-white drop-shadow-[0_2px_4px_rgb(16_22_46/0.5)]" fill="none">
          <path d="M60 4 C 56 24, 40 38, 10 42 M18 34 L9 42 L19 47" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </motion.div>

      <div key={round}>
        {/* Name tag */}
        <Sticker x={4} y={4} rotate={-7} delay={0.1} z={z('tag')} onFront={front('tag')} {...common}>
          <div className={`w-44 overflow-hidden rounded-xl bg-white ${NOTE_SHADOW} sm:w-48`}>
            <div className="bg-[#c8251c] px-3 pt-2 pb-1.5 text-center text-white">
              <p className="font-display text-lg leading-none font-extrabold tracking-wide">HELLO</p>
              <p className="text-[10px] font-semibold tracking-[0.2em] uppercase">my name is</p>
            </div>
            <p className="px-3 py-3 text-center text-[2.2rem] leading-none font-semibold text-ink font-hand">
              Sabreen
            </p>
          </div>
        </Sticker>

        {/* Sticky notes */}
        <Sticker x={4} y={66} rotate={4} delay={0.4} z={z('note1')} onFront={front('note1')} {...common}>
          <div className={`relative w-36 bg-[#ffe680] p-3.5 pt-4 sm:w-40 ${NOTE_SHADOW}`}>
            <Tape className="-top-2.5 left-4 rotate-[-8deg]" color="#ff9ec7" />
            <p className="text-[1.35rem] leading-[1.15] font-semibold text-ink font-hand">
              Users first, pixels second ✨
            </p>
          </div>
        </Sticker>
        {/* Palette */}
        <Sticker x={4} y={89} rotate={-3} delay={0.7} z={z('palette')} onFront={front('palette')} {...common}>
          <div className={`flex items-center gap-1 rounded-full bg-white p-1.5 ${NOTE_SHADOW}`}>
            {['#6c4cf1', '#e0579f', '#f0a23b', '#10b981', '#10162e'].map((c) => (
              <span key={c} className="size-6 rounded-full" style={{ background: c }} />
            ))}
          </div>
        </Sticker>

        {/* Type card */}
        <Sticker x={74} y={68} rotate={8} delay={0.8} z={z('type')} onFront={front('type')} {...common}>
          <div className={`rounded-2xl bg-ink px-4 py-3 text-white ${NOTE_SHADOW}`}>
            <p className="font-display text-3xl leading-none font-extrabold">Aa</p>
            <p className="mt-1 text-[10px] text-white/60">Bricolage · 800</p>
          </div>
        </Sticker>

        {/* Emoji stickers */}
        {[
          { id: 'coffee', e: '☕', x: 4, y: 31, r: -10, d: 0.85 },
          { id: 'bulb', e: '💡', x: 84, y: 51, r: 12, d: 0.95 },
          { id: 'paint', e: '🎨', x: 4, y: 46, r: 8, d: 1.05 },
          { id: 'heart', e: '💜', x: 84, y: 37, r: -8, d: 1.15 },
        ].map((s) => (
          <Sticker key={s.id} x={s.x} y={s.y} rotate={s.r} delay={s.d} z={z(s.id)} onFront={front(s.id)} {...common}>
            <span className={`grid size-12 place-items-center rounded-full border-[3px] border-white bg-white text-2xl ${NOTE_SHADOW}`}>{s.e}</span>
          </Sticker>
        ))}
      </div>

      {/* Hint / tidy */}
      <motion.div
        className="absolute right-3 bottom-3 z-[60] flex items-center gap-2"
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false }}
        transition={{ delay: 1.4, duration: 0.5, ease }}
      >
        {touched ? (
          <button
            type="button"
            onClick={tidy}
            className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-white shadow-lg transition-transform hover:-translate-y-0.5 dark:bg-white dark:text-ink"
          >
            <RotateCcw className="size-3.5" aria-hidden /> Tidy up
          </button>
        ) : (
          <span aria-hidden className="rounded-full bg-white/85 px-3 py-1.5 text-xs font-semibold text-ink shadow-md backdrop-blur dark:bg-black/50 dark:text-white">
            Drag the stickers ✋
          </span>
        )}
      </motion.div>
    </div>
  );
}
