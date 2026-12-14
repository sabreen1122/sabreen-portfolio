import { useEffect } from 'react';

/**
 * The browser tries to jump to #section before React has rendered it, so deep links
 * like /#work would land at the top. Re-run the jump once content exists, and again
 * after async content (projects) has had time to load and change the layout.
 */
export function useHashScroll(): void {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const jump = () => document.getElementById(id)?.scrollIntoView({ behavior: 'auto', block: 'start' });
    const raf = requestAnimationFrame(jump);
    const t = window.setTimeout(jump, 600);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t);
    };
  }, []);
}
