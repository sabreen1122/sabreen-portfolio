import { useEffect } from 'react';

/** Section titles that rise out of a mask as they scroll into view. */
const TITLES = 'main section:not(#intro) h2.text-h2';
/** Pictures and panels that open out of a rounded window as they scroll into view. */
const UNMASK = '#about figure, #process .spotlight, #certifications ul > li > *';
/** Buttons that lean toward the mouse. */
const MAGNETIC = '.btn';

/**
 * Page-wide motion touches, added by selector so each section's markup stays simple:
 * masked title reveals, unmasking pictures and magnetic buttons. They replay when you
 * scroll back up, and switch off for visitors who prefer reduced motion.
 */
export function useScrollFx() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduce.matches) return;

    // A clipped element reports no visible area, so each one is watched through its parent.
    const targets = new Map<Element, HTMLElement[]>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          for (const el of targets.get(e.target) ?? []) {
            if (e.isIntersecting) el.dataset.in = '';
            // Only reset once it is fully below the viewport, so scrolling past doesn't flicker.
            else if (e.boundingClientRect.top > 0) delete el.dataset.in;
          }
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.05 },
    );

    const watch = (el: HTMLElement, kind: string) => {
      if (el.dataset.fx) return;
      el.dataset.fx = kind;
      const host = el.parentElement ?? el;
      const list = targets.get(host);
      if (list) list.push(el);
      else {
        targets.set(host, [el]);
        io.observe(host);
      }
    };
    const scan = () => {
      document.querySelectorAll<HTMLElement>(TITLES).forEach((el) => watch(el, 'title'));
      document.querySelectorAll<HTMLElement>(UNMASK).forEach((el) => watch(el, 'unmask'));
    };
    scan();
    // Projects load after the first paint, so pick up new elements as they appear.
    let queued = 0;
    const mo = new MutationObserver(() => {
      if (queued) return;
      queued = window.setTimeout(() => {
        queued = 0;
        scan();
      }, 150);
    });
    const main = document.getElementById('main');
    if (main) mo.observe(main, { childList: true, subtree: true });

    // Magnetic buttons (mouse only).
    let active: HTMLElement | null = null;
    const release = () => {
      if (!active) return;
      active.style.removeProperty('--mgx');
      active.style.removeProperty('--mgy');
      active = null;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const btn = (e.target as Element | null)?.closest?.<HTMLElement>(MAGNETIC) ?? null;
      if (btn !== active) release();
      if (!btn || btn.matches(':disabled')) return;
      active = btn;
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      btn.style.setProperty('--mgx', `${(dx * 6).toFixed(1)}px`);
      btn.style.setProperty('--mgy', `${(dy * 5).toFixed(1)}px`);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', release);

    return () => {
      io.disconnect();
      mo.disconnect();
      window.clearTimeout(queued);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', release);
    };
  }, []);
}
