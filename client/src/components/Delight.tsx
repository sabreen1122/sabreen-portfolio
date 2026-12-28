import { useEffect, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

/**
 * Extra, purely decorative delight layered over the whole site. Nothing here changes how a
 * section works: every piece ignores the pointer, hides from screen readers and switches off
 * for visitors who prefer reduced motion.
 *
 * - CursorRing: a soft ring that trails the mouse, swells over anything clickable and says
 *   "View" over project cards.
 * - ClickBurst: a tiny burst of brand-coloured sparks wherever you click or tap.
 * - Bokeh: slow glowing specks drifting up behind the page.
 * - Eyebrow shine: section labels catch a sweep of light as they scroll into view.
 */

const BRAND = ['#7c5cff', '#a99cff', '#e0579f', '#f0a23b', '#14b38a'];

/** Labels the ring shows over particular things (first match wins). */
const LABELS: [string, string][] = [
  ['#work article.spotlight', 'View'],
  ['#certifications .spotlight', 'Open'],
  ['.intro-card', 'Peek'],
];
const CLICKABLE = 'a, button, [role="button"], input[type="submit"], label, select, summary, .btn';

export function CursorRing() {
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ring.current;
    const tag = label.current;
    if (!el || !tag || reduce) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let x = -100;
    let y = -100;
    let tx = -100;
    let ty = -100;
    let raf = 0;
    let shown = false;
    const tick = () => {
      x += (tx - x) * 0.2;
      y += (ty - y) * 0.2;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX;
      ty = e.clientY;
      if (!shown) {
        x = tx;
        y = ty;
        shown = true;
        el.dataset.on = '';
      }
      const t = e.target as Element | null;
      let text = '';
      for (const [sel, l] of LABELS) {
        if (t?.closest?.(sel)) {
          text = l;
          break;
        }
      }
      const typing = !!t?.closest?.('input:not([type="submit"]), textarea, [contenteditable="true"]');
      el.dataset.mode = text ? 'label' : typing ? 'text' : t?.closest?.(CLICKABLE) ? 'link' : 'idle';
      if (text && tag.textContent !== text) tag.textContent = text;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onDown = () => {
      el.dataset.press = '';
    };
    const onUp = () => {
      delete el.dataset.press;
    };
    const onLeave = () => {
      delete el.dataset.on;
      shown = false;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [reduce]);

  if (reduce) return null;
  return (
    <div ref={ring} aria-hidden className="cursor-ring">
      <i />
      <span ref={label} />
    </div>
  );
}

export function ClickBurst() {
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const t = e.target as Element | null;
      if (t?.closest?.('input, textarea, select, [contenteditable="true"]')) return;
      const host = document.createElement('div');
      host.className = 'click-burst';
      host.setAttribute('aria-hidden', 'true');
      host.style.left = `${e.clientX}px`;
      host.style.top = `${e.clientY}px`;
      const n = 9;
      for (let i = 0; i < n; i++) {
        const s = document.createElement('i');
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
        const d = 26 + Math.random() * 22;
        const c = BRAND[i % BRAND.length]!;
        s.style.background = c;
        s.style.boxShadow = `0 0 6px ${c}`;
        if (i % 3 === 0) s.className = 'star';
        host.appendChild(s);
        s.animate(
          [
            { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
            { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(0.2) rotate(${90 + i * 20}deg)`, opacity: 0 },
          ],
          { duration: 600 + Math.random() * 250, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' },
        );
      }
      const ring = document.createElement('b');
      host.appendChild(ring);
      ring.animate([{ transform: 'translate(-50%, -50%) scale(0.2)', opacity: 0.7 }, { transform: 'translate(-50%, -50%) scale(1)', opacity: 0 }], {
        duration: 500,
        easing: 'ease-out',
        fill: 'forwards',
      });
      document.body.appendChild(host);
      window.setTimeout(() => host.remove(), 950);
    };
    window.addEventListener('pointerdown', onDown, { passive: true });
    return () => window.removeEventListener('pointerdown', onDown);
  }, [reduce]);
  return null;
}

export function Bokeh() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const cv = canvas.current;
    if (!cv || reduce) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    type Speck = { x: number; y: number; r: number; v: number; drift: number; phase: number; c: string };
    let w = 0;
    let h = 0;
    let specks: Speck[] = [];
    const size = () => {
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      w = window.innerWidth;
      h = window.innerHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = w < 640 ? 12 : 26;
      specks = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 2 + Math.random() * 5,
        v: 6 + Math.random() * 14,
        drift: 8 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        c: BRAND[i % BRAND.length]!,
      }));
    };
    size();
    window.addEventListener('resize', size);
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!document.hidden) {
        ctx.clearRect(0, 0, w, h);
        const t = now / 1000;
        for (const s of specks) {
          s.y -= s.v * dt;
          if (s.y < -20) {
            s.y = h + 20;
            s.x = Math.random() * w;
          }
          const x = s.x + Math.sin(t * 0.4 + s.phase) * s.drift;
          const a = 0.35 + 0.35 * Math.sin(t * 0.9 + s.phase);
          const g = ctx.createRadialGradient(x, s.y, 0, x, s.y, s.r * 4);
          g.addColorStop(0, s.c);
          g.addColorStop(1, s.c + '00');
          ctx.globalAlpha = a;
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, s.y, s.r * 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', size);
    };
  }, [reduce]);
  if (reduce) return null;
  return <canvas ref={canvas} aria-hidden className="bokeh pointer-events-none fixed inset-0 z-0" />;
}

type DoodleShape = 'loop' | 'arrow' | 'zigzag' | 'stars';
const PATHS: Record<DoodleShape, string> = {
  loop: 'M8 20 C 40 -4, 70 40, 46 52 C 26 62, 22 30, 54 26 C 86 22, 96 70, 120 92',
  arrow: 'M10 8 C 60 10, 100 40, 92 96 M78 82 L92 98 L106 80',
  zigzag: 'M6 30 L26 10 L46 30 L66 10 L86 30 L106 10',
  stars: 'M20 70 C 40 40, 70 80, 100 30',
};

/**
 * A hand-drawn doodle that sits in the seam between two sections and draws itself as you
 * scroll past. Wide screens only, in the empty margins beside the content.
 */
export function SeamDoodle({ shape, side, color }: { shape: DoodleShape; side: 'left' | 'right'; color: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  const draw = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const spin = useTransform(scrollYProgress, [0, 1], [-20, 0]);
  return (
    <div ref={ref} aria-hidden className="pointer-events-none relative z-[2] hidden h-0 xl:block">
      <motion.svg
        viewBox="0 0 130 110"
        className={`absolute -top-14 w-28 ${side === 'left' ? 'left-[3%]' : 'right-[3%] -scale-x-100'}`}
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={reduce ? undefined : { rotate: spin }}
      >
        <motion.path d={PATHS[shape]} style={reduce ? undefined : { pathLength: draw }} />
        {shape === 'stars' ? (
          <>
            <motion.path d="M100 18 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill={color} stroke="none" style={reduce ? undefined : { scale: draw, opacity: draw }} />
            <motion.path d="M16 76 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill={color} stroke="none" style={reduce ? undefined : { scale: draw, opacity: draw }} />
          </>
        ) : null}
      </motion.svg>
    </div>
  );
}

/**
 * Cards lean toward the mouse in 3D. Works on every `.spotlight` card except ones that
 * already tilt themselves (project cards) and the large quiz panel.
 */
export function DepthTilt() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let current: HTMLElement | null = null;
    let offTimer = 0;
    const release = (el: HTMLElement) => {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
      el.dataset.tilt = 'off';
      window.clearTimeout(offTimer);
      offTimer = window.setTimeout(() => {
        if (el.dataset.tilt === 'off') delete el.dataset.tilt;
      }, 700);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const card = (e.target as Element | null)?.closest?.('.spotlight') as HTMLElement | null;
      const ok = card && !card.classList.contains('contact-glow') && !card.style.transform && card.offsetWidth < 900;
      const next = ok ? card : null;
      if (current && current !== next) release(current);
      current = next;
      if (!next) return;
      const r = next.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      const k = Math.min(1, 420 / Math.max(r.width, r.height));
      next.dataset.tilt = 'on';
      next.style.setProperty('--ry', `${(x * 9 * k).toFixed(2)}deg`);
      next.style.setProperty('--rx', `${(-y * 7 * k).toFixed(2)}deg`);
    };
    const onLeaveDoc = () => {
      if (current) release(current);
      current = null;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeaveDoc);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeaveDoc);
      window.clearTimeout(offTimer);
    };
  }, []);
  return null;
}
