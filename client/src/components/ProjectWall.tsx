import { useEffect, useRef, type RefObject } from 'react';

/**
 * The intro's "wall of work": real screens from Sabreen's projects on a tilted wall that
 * scrolls slowly in the dark. A spotlight (the pointer, or a slow drift when the pointer is
 * still or on touch screens) brings the screens and their names into view. When the lamp
 * comes on, the whole wall lights up for a moment, then settles softly behind the greeting.
 */

const NAMES: Record<string, { name: string; c: string }> = {
  volt: { name: 'Volt', c: '#c8f25a' },
  medely: { name: 'Medely', c: '#7ee0c3' },
  noctra: { name: 'Noctra', c: '#ff8fb8' },
  hando: { name: 'Hando', c: '#ffc46b' },
  owlbee: { name: 'OwlBee', c: '#ffd84d' },
  finvora: { name: 'Finvora', c: '#8fb7ff' },
  'grab-and-go': { name: 'Grab & Go', c: '#ff7a59' },
};

const COLUMNS = [
  ['volt/find', 'medely/dashboard', 'owlbee/hive', 'noctra/home', 'hando/request'],
  ['grab-and-go/render', 'volt/reserve', 'medely/reminder', 'finvora/cover', 'noctra/recommendations'],
  ['hando/dashboard', 'owlbee/student-home', 'volt/charge', 'noctra/watch-together', 'finvora/card-front'],
  ['medely/schedule', 'volt/cover', 'hando/parcels', 'grab-and-go/poster', 'noctra/search'],
  ['noctra/subscriptions', 'finvora/tees', 'volt/arrive', 'owlbee/chats', 'medely/caregiver'],
  ['owlbee/bee-ai', 'hando/onboarding', 'grab-and-go/box-folded', 'medely/health', 'volt/find'],
  ['finvora/brochure', 'noctra/movie-details', 'hando/confirmation', 'owlbee/reviewer-home', 'medely/add-medication'],
];

type Props = {
  roomRef: RefObject<HTMLElement | null>;
  /** dark → flicker (the bulb stutters) → reveal (all lit) → settle (soft, behind the greeting) */
  phase: 'dark' | 'flicker' | 'reveal' | 'settle';
  reduce: boolean;
};

export function ProjectWall({ roomRef, phase, reduce }: Props) {
  const spot = useRef({ x: 0, y: 0, tx: 0, ty: 0, last: -1e9, ready: false });

  // The spotlight: follows the pointer smoothly; drifts on its own when the pointer is still.
  useEffect(() => {
    const room = roomRef.current;
    if (!room || reduce) return;
    const s = spot.current;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const r = room.getBoundingClientRect();
      s.tx = e.clientX - r.left;
      s.ty = e.clientY - r.top;
      s.last = performance.now();
    };
    if (fine) room.addEventListener('pointermove', onMove);
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      const w = room.clientWidth;
      const h = room.clientHeight;
      if (now - s.last > 2600) {
        // a slow figure-of-eight across the room
        const t = (now - t0) / 1000;
        s.tx = w * (0.5 + 0.36 * Math.sin(t * 0.33));
        s.ty = h * (0.5 + 0.3 * Math.sin(t * 0.52 + 1.2));
      }
      if (!s.ready) {
        s.x = s.tx || w * 0.25;
        s.y = s.ty || h * 0.3;
        s.ready = true;
      }
      const k = now - s.last < 2600 ? 0.16 : 0.04;
      s.x += (s.tx - s.x) * k;
      s.y += (s.ty - s.y) * k;
      if (!document.hidden) {
        room.style.setProperty('--mx', `${s.x.toFixed(1)}px`);
        room.style.setProperty('--my', `${s.y.toFixed(1)}px`);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      room.removeEventListener('pointermove', onMove);
    };
  }, [roomRef, reduce]);

  return (
    <div aria-hidden className="intro-wall pointer-events-none absolute inset-0" data-phase={phase}>
      <div className="intro-wall-plane">
        {COLUMNS.map((col, i) => (
          <div key={i} className="intro-wall-col" style={{ ['--dur' as string]: `${70 + (i % 3) * 14}s`, ['--dir' as string]: i % 2 ? 'reverse' : 'normal', marginTop: `${(i * 37) % 120}px` }}>
            <div className="intro-wall-track">
              {[...col, ...col].map((src, j) => {
                const p = NAMES[src.split('/')[0] ?? ''] ?? { name: '', c: '#fff' };
                return (
                  <figure key={j} className="intro-wall-tile">
                    <img src={`/images/${src}.webp`} alt="" loading="eager" decoding="async" draggable={false} />
                    <figcaption>
                      <i style={{ background: p.c, boxShadow: `0 0 8px ${p.c}` }} />
                      {p.name}
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      {/* The dark: covers the wall everywhere except a soft spotlight */}
      <div className="intro-wall-dark" />
      {/* Keeps the words in the middle easy to read */}
      <div className="intro-wall-hush" />
    </div>
  );
}
