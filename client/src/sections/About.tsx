import { motion, useReducedMotion } from 'framer-motion';
import { GraduationCap, Sparkles } from 'lucide-react';
import { CountUp } from '../components/CountUp';
import { StickerBoard } from '../components/StickerBoard';
import { Reveal, RevealGroup, RevealItem } from '../components/Reveal';
import { DoodleLayer, ScribbleUnderline } from '../components/Doodles';
import { Eyebrow } from '../components/SectionHeading';
import { profile, stats } from '../data/site';
import { useSpotlight } from '../hooks/useSpotlight';

const STAT_TINTS = ['#6c4cf1', '#e0579f', '#f0a23b'];

/** Circular "open to work" badge whose text slowly rotates. */
function SpinBadge() {
  const text = 'UI/UX DESIGNER ✦ OPEN TO WORK ✦ ';
  return (
    <div aria-hidden className="absolute -top-9 -right-4 z-30 grid size-24 sm:size-28 place-items-center rounded-full bg-ink text-white shadow-[0_0_40px_-4px_rgb(169_156_255/0.7)] sm:-right-10 dark:bg-white dark:text-ink">
      <svg viewBox="0 0 100 100" className="spin-slow absolute inset-0 size-full">
        <defs>
          <path id="badge-circle" d="M50 50 m-37 0 a37 37 0 1 1 74 0 a37 37 0 1 1 -74 0" />
        </defs>
        <text fontSize="9.6" fontWeight="700" letterSpacing="1.6" fill="currentColor">
          <textPath href="#badge-circle">{text}</textPath>
        </text>
      </svg>
      <Sparkles className="size-7 text-warm" />
    </div>
  );
}

export function About() {
  const reduce = useReducedMotion();
  const onMove = useSpotlight<HTMLElement>();

  return (
    <section id="about" aria-labelledby="about-title" className="relative overflow-x-clip py-20 md:py-32">
      <div aria-hidden className="aurora ambient top-10 -left-32 size-[30rem] bg-[#b9b0ff]" />
      <div aria-hidden className="aurora ambient -right-24 bottom-0 size-[24rem] bg-[#ffd29a]" style={{ animationDelay: '-7s' }} />
      <DoodleLayer
        items={[
          { kind: 'spiral', className: 'top-16 right-[6%] w-12', color: '#e0579f' },
          { kind: 'cloud', className: 'bottom-12 left-[3%] w-24 hidden md:block', color: 'var(--accent)', delay: 1 },
          { kind: 'heart', className: 'bottom-[30%] right-[3%] w-8 hidden lg:block', color: '#f0a23b', delay: 2 },
        ]}
      />

      <div className="relative container-page grid items-center gap-16 md:grid-cols-[minmax(0,26rem)_1fr] md:gap-16 lg:gap-24">
        {/* Portrait */}
        <Reveal>
          <figure className="relative mx-auto mt-6 w-[86%] max-w-[25rem] md:mt-0 md:w-full">
            {/* Spinning gradient ring + its glow */}
            <div aria-hidden className="ring-spin absolute -inset-8 rounded-full opacity-40 blur-3xl" />
            <div aria-hidden className="ring-spin absolute -inset-[3px] rounded-[2.2rem]" />

            <div className="relative">
              <StickerBoard />
            </div>

            <SpinBadge />
          </figure>
        </Reveal>

        <div>
          <Reveal as="header">
            <Eyebrow>01 · About</Eyebrow>
            <h2 id="about-title" className="text-h2 font-bold">
              Hi, I&apos;m{' '}
              <span className="relative inline-block">
                <span className="text-shimmer">{profile.firstName}</span>
                <ScribbleUnderline />
              </span>
              <motion.span
                aria-hidden
                className="ml-2 inline-block origin-[70%_70%]"
                animate={reduce ? undefined : { rotate: [0, 18, -8, 18, 0, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 2.5 }}
              >
                👋
              </motion.span>
            </h2>
          </Reveal>
          <Reveal delay={0.05}>
            <div className="mt-6 max-w-[62ch] space-y-4 text-lg text-muted">
              {profile.bio.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <ul className="mt-8 flex flex-wrap gap-3">
              {profile.education.map((e) => (
                <li
                  key={e.title}
                  onPointerMove={onMove}
                  className="spotlight flex items-center gap-3 rounded-2xl border border-line bg-raised/80 px-4 py-3 backdrop-blur transition-transform duration-300 hover:-translate-y-0.5"
                >
                  <span className="relative z-[2] grid size-9 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
                    <GraduationCap className="size-5" aria-hidden />
                  </span>
                  <span className="relative z-[2]">
                    <span className="block text-[0.95rem] leading-tight font-semibold">{e.title}</span>
                    <span className="text-sm text-muted">{e.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>

          <RevealGroup as="ul" className="mt-10 grid grid-cols-3 gap-3 sm:gap-5">
            {stats.map((s, i) => {
              const tint = STAT_TINTS[i % STAT_TINTS.length]!;
              return (
                <RevealItem as="li" key={s.label}>
                  <div
                    onPointerMove={onMove}
                    style={{ ['--glow' as string]: tint }}
                    className="spotlight group relative h-full overflow-hidden rounded-2xl border border-line bg-raised/80 p-4 backdrop-blur transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_20px_40px_-20px_var(--glow)] sm:p-6"
                  >
                    <span aria-hidden className="absolute inset-x-0 top-0 h-[3px]" style={{ background: `linear-gradient(90deg, transparent, ${tint}, transparent)` }} />
                    <span aria-hidden className="absolute -top-10 -right-10 size-24 rounded-full opacity-20 blur-2xl transition-opacity duration-500 group-hover:opacity-50" style={{ background: tint }} />
                    <CountUp
                      to={s.value}
                      suffix={s.suffix}
                      className="relative z-[2] block font-display text-[clamp(2rem,1.5rem+2.4vw,3.25rem)] leading-none font-extrabold tracking-tight"
                    />
                    <span className="relative z-[2] mt-2 block text-sm leading-snug text-muted sm:text-base">{s.label}</span>
                  </div>
                </RevealItem>
              );
            })}
          </RevealGroup>
        </div>
      </div>
    </section>
  );
}
