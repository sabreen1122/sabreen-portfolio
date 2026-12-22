import { useEffect } from 'react';

/** Section labels ("01 · About" and friends) catch a sweep of light when they come into view. */
export function useShineOnView() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const el = e.target as HTMLElement;
          if (e.isIntersecting) el.dataset.shine = '';
          else if (e.boundingClientRect.top > 0) delete el.dataset.shine;
        }
      },
      { threshold: 0.6 },
    );
    const scan = () => document.querySelectorAll('main p:has(> .eyebrow-dot), .footer-mark').forEach((el) => io.observe(el));
    scan();
    const t = window.setTimeout(scan, 1500);
    return () => {
      io.disconnect();
      window.clearTimeout(t);
    };
  }, []);
}
