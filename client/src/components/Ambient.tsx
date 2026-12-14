import { motion, useMotionValue, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { useEffect } from 'react';

/** Gradient bar along the top edge showing how far down the page you are. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[70] h-[3px] origin-left bg-gradient-to-r from-accent via-[#e0579f] to-warm shadow-[0_0_12px_rgb(169_156_255/0.8)]"
    />
  );
}

/** A soft light that trails the mouse across the page (mouse only, off for reduced motion). */
export function CursorGlow() {
  const reduce = useReducedMotion();
  const x = useMotionValue(-600);
  const y = useMotionValue(-600);
  const sx = useSpring(x, { stiffness: 90, damping: 20 });
  const sy = useSpring(y, { stiffness: 90, damping: 20 });

  useEffect(() => {
    if (reduce) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      x.set(e.clientX - 300);
      y.set(e.clientY - 300);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [reduce, x, y]);

  if (reduce) return null;
  return (
    <motion.div
      aria-hidden
      style={{ x: sx, y: sy }}
      className="pointer-events-none fixed top-0 left-0 z-0 hidden size-[600px] rounded-full bg-[radial-gradient(circle,rgb(139_123_255/0.13),transparent_60%)] md:block dark:bg-[radial-gradient(circle,rgb(169_156_255/0.12),transparent_60%)]"
    />
  );
}
