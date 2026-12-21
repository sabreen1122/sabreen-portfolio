import { motion, type MotionValue } from 'framer-motion';

/**
 * The intro's "wall of work": real screens from Sabreen's projects on a tilted wall whose
 * columns drift slowly up and down. The intro shows it through the letters of her name.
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
  scale: MotionValue<number> | number;
  x: MotionValue<number> | number;
  y: MotionValue<number> | number;
};

export function ProjectWall({ scale, x, y }: Props) {
  return (
    <div aria-hidden className="intro-wall pointer-events-none absolute inset-0">
      <motion.div className="absolute inset-0" style={{ scale, x, y }}>
        <div className="intro-wall-plane">
          {COLUMNS.map((col, i) => (
            <div key={i} className="intro-wall-col" style={{ ['--dur' as string]: `${64 + (i % 3) * 12}s`, ['--dir' as string]: i % 2 ? 'reverse' : 'normal', marginTop: `${(i * 37) % 120}px` }}>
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
      </motion.div>
    </div>
  );
}
