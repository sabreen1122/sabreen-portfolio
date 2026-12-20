import { motion, useScroll, useSpring } from 'framer-motion';
import { useRef } from 'react';
import { ProcessVisual } from '../components/ProcessVisual';
import { Doodle, DoodleLayer, ScribbleUnderline, type DoodleKind } from '../components/Doodles';
import { SectionHeading } from '../components/SectionHeading';
import { processSteps } from '../data/site';
import { useSpotlight } from '../hooks/useSpotlight';

const ease = [0.22, 1, 0.36, 1] as const;
const STEP_DOODLES: DoodleKind[] = ['sparkle', 'heart', 'cursor', 'circle', 'pencil', 'star', 'bulb', 'smile', 'sparkle'];
const TINTS = ['#6c4cf1', '#f97316', '#e0579f', '#f0a23b', '#3b82f6', '#8b5cf6', '#10b981', '#ef4444', '#4f7cff'];

export function Process() {
  const listRef = useRef<HTMLOListElement>(null);
  const onMove = useSpotlight<HTMLDivElement>();
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 75%', 'end 60%'] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  return (
    <section id="process" aria-labelledby="process-title" className="relative overflow-hidden py-20 md:py-32">
      <div aria-hidden className="ambient top-1/3 -right-48 size-[32rem] bg-[#a6e3d6]" />
      <DoodleLayer
        items={[
          { kind: 'bulb', className: 'top-20 right-[8%] w-10', color: '#f0a23b' },
          { kind: 'sparkle', className: 'top-28 left-[4%] w-8', color: '#10b981', delay: 1.5 },
          { kind: 'loop', className: 'top-[16%] left-[1%] w-28 hidden lg:block', color: '#e0579f', delay: 1 },
          { kind: 'star', className: 'top-[24%] right-[2%] w-9 hidden lg:block', color: 'var(--accent)', delay: 0.5 },
          { kind: 'cursor', className: 'top-[33%] left-[2.5%] w-8 hidden lg:block', color: '#3b82f6', delay: 2 },
          { kind: 'heart', className: 'top-[42%] right-[3%] w-9 hidden lg:block', color: '#e0579f', delay: 1.2 },
          { kind: 'spiral', className: 'top-[52%] left-[1.5%] w-12 hidden lg:block', color: '#f0a23b', delay: 0.8 },
          { kind: 'pencil', className: 'top-[60%] right-[1.5%] w-12 hidden lg:block', color: '#8b5cf6', delay: 1.8 },
          { kind: 'zigzag', className: 'top-[69%] left-[1%] w-20 hidden lg:block', color: '#10b981', delay: 0.3 },
          { kind: 'smile', className: 'top-[77%] right-[2.5%] w-10 hidden lg:block', color: '#f0a23b', delay: 2.2 },
          { kind: 'cloud', className: 'top-[86%] left-[2%] w-20 hidden lg:block', color: 'var(--accent)', delay: 1 },
          { kind: 'arrow', className: 'bottom-10 right-[6%] w-24 hidden md:block', color: '#e0579f', delay: 1.4 },
        ]}
      />

      <div className="relative container-page">
        <SectionHeading id="process-title" title={
            <>
              How I{' '}
              <span className="relative inline-block">
                work
                <ScribbleUnderline color="#10b981" />
              </span>
            </>
          } eyebrow="03 · Process" align="split">
          Nine stages, in order — though real projects loop back. Each one is shown through Medely, my medication reminder app.
        </SectionHeading>

        <div className="relative">
          {/* Track with a glowing, scroll-linked fill */}
          <div aria-hidden className="absolute top-4 bottom-4 left-[1.4375rem] w-0.5 rounded-full bg-line md:left-1/2 md:-translate-x-1/2" />
          <motion.div
            aria-hidden
            style={{ scaleY: fill }}
            className="absolute top-4 bottom-4 left-[1.4375rem] w-0.5 origin-top rounded-full bg-gradient-to-b from-accent via-[#e0579f] to-warm shadow-[0_0_14px_2px_rgb(169_156_255/0.6)] md:left-1/2 md:-translate-x-1/2"
          />

          <ol ref={listRef} className="relative space-y-10 md:space-y-16">
            {processSteps.map((step, i) => {
              const tint = TINTS[i % TINTS.length]!;
              const flip = i % 2 === 1;
              return (
                <li key={step.title} className="relative grid grid-cols-[3rem_1fr] gap-4 md:grid-cols-[1fr_4rem_1fr] md:gap-8">
                  {/* Node */}
                  <div className="relative z-10 flex justify-center md:col-start-2 md:row-start-1 md:items-center">
                    <motion.span
                      initial={{ scale: 0.6, opacity: 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: false, margin: '0px 0px -20% 0px' }}
                      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                      className="grid size-12 place-items-center rounded-full border-2 bg-bg font-display text-base font-extrabold"
                      style={{ borderColor: tint, color: `color-mix(in oklab, ${tint} 55%, var(--fg))`, boxShadow: `0 0 0 6px color-mix(in oklab, ${tint} 14%, transparent), 0 0 28px -2px ${tint}` }}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </motion.span>
                  </div>

                  {/* Text */}
                  <motion.div
                    initial={{ opacity: 0, x: flip ? 30 : -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: false, margin: '0px 0px -15% 0px' }}
                    transition={{ duration: 0.7, ease }}
                    className={`md:row-start-1 md:self-center ${flip ? 'md:col-start-3' : 'md:col-start-1 md:text-right'}`}
                  >
                    <h3 className={`flex items-center gap-2 font-display text-xl font-bold sm:text-2xl ${flip ? '' : 'md:flex-row-reverse'}`}>
                      <span>{step.title}</span>
                      <span aria-hidden className="relative inline-block size-7 shrink-0">
                        <Doodle kind={STEP_DOODLES[i % STEP_DOODLES.length]!} className="inset-0 size-full" color={tint} stroke={3.5} drift={false} />
                      </span>
                    </h3>
                    <p className={`mt-2 max-w-[44ch] text-muted ${flip ? '' : 'md:ml-auto'}`}>{step.description}</p>
                    <p
                      className="mt-3 inline-block rounded-xl px-3.5 py-2 text-left text-[0.925rem]"
                      style={{ background: `color-mix(in oklab, ${tint} 12%, transparent)` }}
                    >
                      {step.example}
                    </p>
                  </motion.div>

                  {/* Visual */}
                  <motion.div
                    initial={{ opacity: 0, y: 30, rotate: flip ? -2 : 2 }}
                    whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                    viewport={{ once: false, margin: '0px 0px -15% 0px' }}
                    transition={{ duration: 0.8, ease, delay: 0.1 }}
                    className={`col-start-2 md:row-start-1 ${flip ? 'md:col-start-1' : 'md:col-start-3'}`}
                  >
                    <div
                      onPointerMove={onMove}
                      className="spotlight overflow-hidden rounded-[1.5rem] border border-line bg-raised p-4 shadow-soft transition-transform duration-500 ease-(--ease-out-soft) hover:-translate-y-1 sm:p-5"
                      style={{
                        ['--glow' as string]: tint,
                        backgroundImage: `radial-gradient(120% 90% at ${flip ? '100%' : '0%'} 0%, color-mix(in oklab, ${tint} 14%, transparent), transparent 60%)`,
                      }}
                    >
                      <div className="relative z-[2] mx-auto max-w-[22rem]">
                        <ProcessVisual index={i} />
                      </div>
                    </div>
                  </motion.div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
