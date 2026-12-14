import { DoodleLayer } from '../components/Doodles';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, FileDown } from 'lucide-react';
import { useEffect, useState } from 'react';
import { HeroCanvas } from '../components/HeroCanvas';
import { profile } from '../data/site';

const ease = [0.22, 1, 0.36, 1] as const;


function RotatingRole() {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const t = window.setInterval(() => setIndex((i) => (i + 1) % profile.roles.length), 2600);
    return () => window.clearInterval(t);
  }, [reduce]);

  return (
    <span className="flex overflow-hidden sm:inline-flex sm:align-bottom" aria-hidden>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={profile.roles[index]}
          initial={{ y: '80%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '-80%', opacity: 0 }}
          transition={{ duration: 0.35, ease }}
          className="whitespace-nowrap text-accent"
        >
          {profile.roles[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function Hero() {
  const { scrollY } = useScroll();
  const reduce = useReducedMotion();
  const stageY = useTransform(scrollY, [0, 600], [0, reduce ? 0 : 80]);

  return (
    <section id="top" aria-labelledby="hero-title" className="relative flex flex-col justify-center overflow-hidden pt-28 pb-16 sm:pt-32 md:pb-24 lg:min-h-[100svh]">
      <DoodleLayer
        className="z-[1]"
        items={[
          { kind: 'sparkle', className: 'top-[16%] left-[3%] w-8 hidden sm:block', color: '#f0a23b' },
          { kind: 'squiggle', className: 'bottom-[10%] left-[6%] w-28 hidden md:block', color: 'var(--accent)', delay: 1 },
          { kind: 'star', className: 'top-[14%] left-[44%] w-7 hidden lg:block', color: '#e0579f', delay: 2 },
          { kind: 'arrow', className: 'bottom-[18%] left-[45%] w-24 hidden xl:block', color: '#10b981', delay: 1.5 },
        ]}
      />
      {/* Gradient mesh */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="mesh-blob top-[-10%] left-[-10%] size-[42rem] bg-[#b9b0ff]" />
        <div className="mesh-blob top-[20%] right-[-15%] size-[36rem] bg-[#ffd29a]" style={{ animationDelay: '-8s' }} />
        <div className="mesh-blob bottom-[-25%] left-[30%] size-[30rem] bg-[#a6e3d6]" style={{ animationDelay: '-15s' }} />
        <div className="hero-grid absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-bg" />
      </div>

      <div className="container-page grid items-center gap-14 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.6, ease }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-raised/70 py-1.5 pr-4 pl-2 text-sm font-medium backdrop-blur"
          >
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
            </span>
            Open to internships and junior roles
          </motion.p>

          {/* The heading itself is watched (its lines start clipped out of view), then each line rises in. */}
          <motion.h1 id="hero-title" className="text-display font-extrabold" initial="hidden" whileInView="shown" viewport={{ once: false, amount: 0.3 }}>
            {['I design digital', 'experiences that', 'make everyday life', 'simpler.'].map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[0.06em]">
                <motion.span
                  className="block"
                  variants={{ hidden: { y: '105%' }, shown: { y: 0 } }}
                  transition={{ duration: 0.9, delay: 0.15 + i * 0.1, ease }}
                >
                  {i === 3 ? <span className="text-shimmer">{line}</span> : line}
                </motion.span>
              </span>
            ))}
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.7, delay: 0.55, ease }}
            className="mt-8 max-w-xl"
          >
            <p className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
              <span className="sr-only">I&apos;m {profile.name}, UI/UX designer and vibe coder.</span>
              <span aria-hidden>
                I&apos;m {profile.name}, <RotatingRole />
              </span>
            </p>
            <p className="mt-3 text-lg text-muted">{profile.intro}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.7, delay: 0.7, ease }}
            className="mt-9 flex flex-wrap gap-3"
          >
            <a href="#work" className="btn btn-glow bg-fg text-bg">
              View projects
              <ArrowDown className="size-4" aria-hidden />
            </a>
            <a href="#contact" className="btn border border-line bg-raised/60 backdrop-blur hover:border-fg/30">
              Contact me
            </a>
            <a
              href={profile.resume}
              target="_blank"
              rel="noreferrer"
              download="Sabreen-Banu-Resume.pdf"
              className="btn border border-line bg-raised/60 backdrop-blur hover:border-fg/30"
            >
              <FileDown className="size-4" aria-hidden />
              Resume
              <span className="sr-only">(PDF)</span>
            </a>
          </motion.div>
        </div>

        {/* Live design canvas */}
        <motion.div style={{ y: stageY }} className="relative">
          <HeroCanvas />
        </motion.div>
      </div>
    </section>
  );
}
