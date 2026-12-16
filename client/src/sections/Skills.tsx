import { motion, useReducedMotion } from 'framer-motion';
import { PenTool, Wrench } from 'lucide-react';
import { Marquee } from '../components/Marquee';
import { Reveal } from '../components/Reveal';
import { DoodleLayer, ScribbleUnderline } from '../components/Doodles';
import { SectionHeading } from '../components/SectionHeading';
import { SkillScenes } from '../components/SkillScenes';
import { skillGroups } from '../data/site';
import { useSpotlight } from '../hooks/useSpotlight';

const ease = [0.22, 1, 0.36, 1] as const;
const TOOL_COLORS = ['#6c4cf1', '#e0579f', '#00a3ff', '#f0a23b', '#10b981', '#d97757', '#14b8a6', '#4f7cff'];
/** Colours for tiles that have their own (HTML orange, CSS blue). */
const TOOL_COLOR_OVERRIDES: Record<string, string> = { HTML: '#e8623d', CSS: '#2f6fde' };
/** What each tool is for, shown under its name. */
const TOOL_USES: Record<string, string> = {
  Figma: 'UI design',
  FigJam: 'Whiteboarding',
  Canva: 'Graphics',
  Miro: 'Workshops',
  Maze: 'User testing',
  Claude: 'AI research',
  ChatGPT: 'AI research',
  'Gemini AI': 'AI research',
  HTML: 'Page structure',
  CSS: 'Styling & layout',
};
/** Tiles that show a symbol instead of the first letter. */
const TOOL_GLYPHS: Record<string, string> = { HTML: '</>', CSS: '{ }' };

/** Small looping diagram: research notes feeding a screen, to give the Design card some life. */
function DesignGlyph() {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 220 120" className="h-auto w-full max-w-[17rem]" aria-hidden>
      <defs>
        <linearGradient id="sk-g" x1="0" x2="1">
          <stop offset="0" stopColor="var(--accent)" />
          <stop offset="1" stopColor="#e0579f" />
        </linearGradient>
      </defs>
      {/* sticky notes */}
      {[
        [8, 12, '#ffe08a'],
        [30, 46, '#b9f3dc'],
        [6, 78, '#ffc9de'],
      ].map(([x, y, c], i) => (
        <motion.g
          key={i}
          initial={{ opacity: 0, x: -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: false }}
          transition={{ delay: 0.2 + i * 0.15, duration: 0.6, ease }}
        >
          <rect x={x as number} y={y as number} width="38" height="30" rx="4" fill={c as string} />
          <rect x={(x as number) + 6} y={(y as number) + 8} width="24" height="3" rx="1.5" fill="#10162e" opacity=".35" />
          <rect x={(x as number) + 6} y={(y as number) + 15} width="16" height="3" rx="1.5" fill="#10162e" opacity=".25" />
        </motion.g>
      ))}
      {/* flowing connector */}
      <motion.path
        d="M76 60 C 110 60, 110 30, 140 30"
        stroke="url(#sk-g)"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
        strokeDasharray="5 6"
        animate={reduce ? undefined : { strokeDashoffset: [0, -44] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
      />
      <motion.path
        d="M76 60 C 110 60, 110 90, 140 90"
        stroke="url(#sk-g)"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
        strokeDasharray="5 6"
        animate={reduce ? undefined : { strokeDashoffset: [0, -44] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'linear', delay: 0.4 }}
      />
      {/* screen */}
      <rect x="146" y="8" width="62" height="104" rx="12" fill="var(--bg-raised)" stroke="var(--fg)" strokeWidth="3" />
      <motion.rect
        x="154"
        y="20"
        width="46"
        height="26"
        rx="6"
        fill="url(#sk-g)"
        animate={reduce ? undefined : { opacity: [0.65, 1, 0.65] }}
        transition={{ duration: 2.4, repeat: Infinity }}
      />
      {[54, 64, 74].map((y, i) => (
        <rect key={y} x="154" y={y} width={[40, 30, 36][i]} height="5" rx="2.5" fill="var(--fg)" opacity=".25" />
      ))}
      <rect x="154" y="92" width="46" height="10" rx="5" fill="var(--fg)" />
    </svg>
  );
}

export function Skills() {
  const onMove = useSpotlight<HTMLDivElement>();
  const design = skillGroups.find((g) => g.title === 'Design');
  const tools = skillGroups.find((g) => g.title === 'Tools');

  return (
    <section id="skills" aria-labelledby="skills-title" className="relative overflow-hidden border-y border-line bg-raised/50 py-20 md:py-32">
      <div aria-hidden className="ambient top-10 -left-40 size-[28rem] bg-[#b9b0ff]" />
      <div aria-hidden className="ambient -right-40 bottom-0 size-[26rem] bg-[#ffc9de]" />
      <DoodleLayer
        items={[
          { kind: 'pencil', className: 'top-16 right-[7%] w-12', color: 'var(--accent)' },
          { kind: 'zigzag', className: 'top-[42%] left-[2%] w-20 hidden lg:block', color: '#f0a23b', delay: 1 },
          { kind: 'star', className: 'bottom-36 right-[3%] w-8', color: '#e0579f', delay: 2 },
        ]}
      />

      <div className="relative container-page">
        <SectionHeading id="skills-title" title={
            <>
              What I bring to{' '}
              <span className="relative inline-block">
                a team
                <ScribbleUnderline color="#e0579f" />
              </span>
            </>
          } eyebrow="02 · Skills">
          Research-led design, from the first interview to a tested, high-fidelity prototype.
        </SectionHeading>

        <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
          {design ? (
            <Reveal>
              <div
                onPointerMove={onMove}
                className="spotlight flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-line bg-raised p-7 shadow-soft sm:p-9"
              >
                <div className="relative z-[2] flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="grid size-11 place-items-center rounded-xl bg-gradient-to-br from-accent to-[#e0579f] text-white shadow-[0_8px_24px_-8px] shadow-accent">
                        <PenTool className="size-5" aria-hidden />
                      </span>
                      <h3 className="text-h3 font-bold">{design.title}</h3>
                    </div>
                    <p className="mt-3 max-w-sm text-muted">{design.description}</p>
                  </div>
                  <DesignGlyph />
                </div>
                <motion.ul
                  className="relative z-[2] mt-8 flex flex-wrap gap-2"
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: false, margin: '0px 0px -10% 0px' }}
                  variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.15 } } }}
                >
                  {design.items.map((item) => (
                    <motion.li
                      key={item}
                      variants={{ hidden: { opacity: 0, y: 10, scale: 0.92 }, show: { opacity: 1, y: 0, scale: 1 } }}
                      transition={{ duration: 0.45, ease }}
                      whileHover={{ y: -3 }}
                      className="cursor-default rounded-full border border-line bg-bg px-4 py-2 text-[0.95rem] font-medium transition-[border-color,background-color,box-shadow] duration-300 hover:border-accent hover:bg-accent-soft hover:shadow-[0_6px_20px_-6px] hover:shadow-accent/50"
                    >
                      {item}
                    </motion.li>
                  ))}
                </motion.ul>
              </div>
            </Reveal>
          ) : null}

          {tools ? (
            <Reveal delay={0.08}>
              <div
                onPointerMove={onMove}
                className="spotlight flex h-full flex-col rounded-[1.75rem] border border-line bg-raised p-7 shadow-soft sm:p-9"
                style={{ ['--glow' as string]: '#f0a23b' }}
              >
                <div className="relative z-[2] flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-xl bg-gradient-to-br from-warm to-[#e0579f] text-white shadow-[0_8px_24px_-8px] shadow-warm">
                    <Wrench className="size-5" aria-hidden />
                  </span>
                  <h3 className="text-h3 font-bold">{tools.title}</h3>
                </div>
                <p className="relative z-[2] mt-3 text-muted">{tools.description}</p>
                <motion.ul
                  className="relative z-[2] mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4"
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: false, margin: '0px 0px -10% 0px' }}
                  variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.2 } } }}
                >
                  {tools.items.map((item, i) => {
                    const c = TOOL_COLOR_OVERRIDES[item] ?? TOOL_COLORS[i % TOOL_COLORS.length]!;
                    return (
                      <motion.li
                        key={item}
                        variants={{ hidden: { opacity: 0, scale: 0.8 }, show: { opacity: 1, scale: 1 } }}
                        transition={{ duration: 0.5, ease }}
                        whileHover={{ y: -4, rotate: i % 2 ? 2 : -2 }}
                        className="group flex flex-col items-center gap-2 rounded-2xl border border-line bg-bg px-2 py-4 text-center transition-shadow duration-300"
                        style={{ ['--c' as string]: c }}
                      >
                        <span
                          aria-hidden
                          className="grid size-10 place-items-center rounded-xl font-display text-lg font-extrabold text-white transition-shadow duration-300 group-hover:shadow-[0_0_24px_2px_var(--c)]"
                          style={{ background: `linear-gradient(135deg, ${c}, color-mix(in oklab, ${c} 55%, #10162e))` }}
                        >
                          {TOOL_GLYPHS[item] ? <span className="text-[0.95rem] tracking-tight">{TOOL_GLYPHS[item]}</span> : item.charAt(0)}
                        </span>
                        <span className="text-sm leading-tight font-semibold">{item}</span>
                        {TOOL_USES[item] ? <span className="-mt-1 text-[0.7rem] leading-tight text-muted">{TOOL_USES[item]}</span> : null}
                      </motion.li>
                    );
                  })}
                </motion.ul>
              </div>
            </Reveal>
          ) : null}
        </div>

        <SkillScenes />
      </div>

      {design ? (
        <div className="relative mt-16 space-y-4 font-display text-2xl font-bold text-fg/80 sm:text-3xl">
          <Marquee items={design.items} speed={45} />
          <Marquee items={[...design.items].reverse()} reverse speed={55} className="text-muted" />
        </div>
      ) : null}
    </section>
  );
}
