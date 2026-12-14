import { motion, useReducedMotion } from 'framer-motion';
import type { CSSProperties } from 'react';

/**
 * Light, hand-drawn doodles to sprinkle around sections. Each one draws itself in
 * when it scrolls into view, then drifts gently. Purely decorative (aria-hidden).
 */

export type DoodleKind =
  | 'squiggle'
  | 'star'
  | 'spiral'
  | 'arrow'
  | 'heart'
  | 'circle'
  | 'sparkle'
  | 'zigzag'
  | 'pencil'
  | 'cursor'
  | 'smile'
  | 'loop'
  | 'bulb'
  | 'cloud';

const PATHS: Record<DoodleKind, { d: string; viewBox: string; fill?: boolean }> = {
  squiggle: { viewBox: '0 0 120 40', d: 'M4 24 C 14 4, 24 4, 32 20 S 50 38, 60 20 S 78 2, 88 20 S 106 36, 116 16' },
  star: { viewBox: '0 0 48 48', d: 'M24 4 L29 18 L44 18 L32 27 L37 42 L24 33 L11 42 L16 27 L4 18 L19 18 Z' },
  spiral: { viewBox: '0 0 60 60', d: 'M30 30 m0 -3 a3 3 0 1 1 -3 3 a7 7 0 0 1 7 -7 a11 11 0 0 1 11 11 a15 15 0 0 1 -15 15 a19 19 0 0 1 -19 -19 a23 23 0 0 1 23 -23' },
  arrow: { viewBox: '0 0 120 70', d: 'M6 60 C 30 66, 52 40, 48 26 C 44 12, 24 22, 36 34 C 50 48, 86 40, 108 14 M94 12 L109 13 L106 28' },
  heart: { viewBox: '0 0 48 44', d: 'M24 40 C 8 28, 2 20, 4 12 C 6 4, 18 2, 24 12 C 30 2, 42 4, 44 12 C 46 20, 40 28, 24 40 Z' },
  circle: { viewBox: '0 0 120 70', d: 'M64 8 C 26 4, 4 22, 8 40 C 12 60, 70 66, 100 52 C 122 40, 114 12, 80 6 C 66 4, 48 8, 40 12' },
  sparkle: { viewBox: '0 0 40 40', d: 'M20 2 C 21 14, 26 19, 38 20 C 26 21, 21 26, 20 38 C 19 26, 14 21, 2 20 C 14 19, 19 14, 20 2 Z' },
  zigzag: { viewBox: '0 0 110 30', d: 'M4 24 L18 6 L32 24 L46 6 L60 24 L74 6 L88 24 L102 6' },
  pencil: {
    viewBox: '0 0 64 64',
    d: 'M10 54 L14 40 L44 10 C 47 7, 51 7, 54 10 C 57 13, 57 17, 54 20 L24 50 Z M14 40 L24 50 M40 14 L50 24 M10 54 L18 52',
  },
  cursor: { viewBox: '0 0 40 48', d: 'M6 4 L6 38 L15 30 L21 44 L27 41 L21 28 L33 28 Z' },
  smile: { viewBox: '0 0 52 52', d: 'M26 4 A22 22 0 1 1 25.9 4 Z M17 20 L17 23 M35 20 L35 23 M15 31 C 20 39, 32 39, 37 31' },
  loop: { viewBox: '0 0 130 50', d: 'M4 40 C 24 40, 30 10, 44 10 C 58 10, 52 36, 40 32 C 28 28, 48 6, 66 18 C 80 28, 74 44, 64 38 C 54 32, 78 8, 96 22 C 108 32, 118 30, 126 20' },
  bulb: {
    viewBox: '0 0 48 60',
    d: 'M24 4 C 12 4, 6 14, 8 24 C 10 32, 16 34, 17 42 L31 42 C 32 34, 38 32, 40 24 C 42 14, 36 4, 24 4 Z M18 48 L30 48 M20 54 L28 54 M24 14 L24 22 M18 18 L30 18',
  },
  cloud: { viewBox: '0 0 90 50', d: 'M20 42 C 6 42, 4 26, 16 24 C 14 12, 30 6, 38 16 C 44 4, 66 6, 66 20 C 80 18, 88 30, 78 40 C 74 44, 70 42, 66 42 Z' },
};

export interface DoodleProps {
  kind: DoodleKind;
  className?: string;
  color?: string;
  /** Stroke width in viewBox units. */
  stroke?: number;
  delay?: number;
  /** Gentle float/rotate after drawing in. */
  drift?: boolean;
  style?: CSSProperties;
}

export function Doodle({ kind, className = '', color = 'var(--accent)', stroke = 3, delay = 0, drift = true, style }: DoodleProps) {
  const reduce = useReducedMotion();
  const p = PATHS[kind];
  return (
    <motion.svg
      aria-hidden
      viewBox={p.viewBox}
      fill="none"
      className={`pointer-events-none absolute ${className}`}
      style={style}
      animate={drift && !reduce ? { y: [0, -8, 0], rotate: [0, 4, 0] } : undefined}
      transition={{ duration: 7 + delay * 2, repeat: Infinity, ease: 'easeInOut', delay }}
    >
      <motion.path
        d={p.d}
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduce ? false : { pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: false, margin: '0px 0px -10% 0px' }}
        transition={{ duration: 1.6, delay: 0.2 + delay * 0.3, ease: 'easeInOut' }}
      />
    </motion.svg>
  );
}

/** A scatter of doodles for a section; positions are given per doodle. */
export function DoodleLayer({ items, className = '' }: { items: DoodleProps[]; className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden opacity-70 dark:opacity-55 ${className}`}>
      {items.map((d, i) => (
        <Doodle key={`${d.kind}-${i}`} {...d} />
      ))}
    </div>
  );
}

/** Hand-drawn underline for a word in a heading. */
export function ScribbleUnderline({ color = 'var(--warm)', className = '' }: { color?: string; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <svg aria-hidden viewBox="0 0 200 20" preserveAspectRatio="none" className={`pointer-events-none absolute -bottom-2 left-0 h-3.5 w-full ${className}`}>
      <motion.path
        d="M3 14 C 40 6, 80 4, 120 8 S 180 14, 197 6"
        fill="none"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: false }}
        transition={{ duration: 0.9, delay: 0.4, ease: 'easeInOut' }}
      />
    </svg>
  );
}
