import { useCallback, useEffect, useRef, useState } from 'react';

const PREFIX = '#project/';

function readId(): string | null {
  const { hash } = window.location;
  return hash.startsWith(PREFIX) ? decodeURIComponent(hash.slice(PREFIX.length)) || null : null;
}

/**
 * Keeps the open project in the URL (#project/hando) so a project can be linked to
 * directly, and the browser's Back button closes the viewer instead of leaving the site.
 */
export function useProjectRoute() {
  const [id, setId] = useState<string | null>(readId);
  // True when we pushed the history entry ourselves, so closing can just go back.
  const pushed = useRef(false);

  useEffect(() => {
    const sync = () => {
      const next = readId();
      if (!next) pushed.current = false;
      setId(next);
    };
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  const open = useCallback((next: string) => {
    const url = `${PREFIX}${encodeURIComponent(next)}`;
    if (readId()) {
      // Switching between projects: replace, so Back still returns to the site.
      window.history.replaceState(null, '', url);
    } else {
      window.history.pushState(null, '', url);
      pushed.current = true;
    }
    setId(next);
  }, []);

  const close = useCallback(() => {
    if (pushed.current) {
      pushed.current = false;
      window.history.back();
    } else {
      // Arrived from a shared link: drop the hash and leave the visitor at the work section.
      window.history.replaceState(null, '', '#work');
      setId(null);
      requestAnimationFrame(() => document.getElementById('work')?.scrollIntoView({ block: 'start' }));
    }
  }, []);

  return { id, open, close };
}
