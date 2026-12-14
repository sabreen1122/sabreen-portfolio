import type { ReactNode } from 'react';
import { Reveal } from './Reveal';

interface SectionHeadingProps {
  id: string;
  title: ReactNode;
  children?: ReactNode;
  align?: 'left' | 'split';
  /** Small glowing label above the title, e.g. "02 · Work". */
  eyebrow?: string;
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="mb-4 inline-flex items-center gap-2.5 rounded-full border border-line bg-raised/70 py-1 pr-3.5 pl-2.5 text-xs font-semibold tracking-[0.14em] text-muted uppercase backdrop-blur">
      <span aria-hidden className="eyebrow-dot size-1.5 rounded-full bg-accent" />
      {children}
    </p>
  );
}

/** Section title plus optional intro. "split" puts the intro beside the title on wide screens. */
export function SectionHeading({ id, title, children, align = 'left', eyebrow }: SectionHeadingProps) {
  return (
    <Reveal
      as="header"
      className={
        align === 'split'
          ? 'mb-12 grid gap-4 md:mb-16 md:grid-cols-[1fr_minmax(0,26rem)] md:items-end md:gap-12'
          : 'mb-12 max-w-2xl md:mb-16'
      }
    >
      <div>
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <h2 id={id} className="text-h2 font-bold">
          {title}
        </h2>
      </div>
      {children ? <p className={`text-lg text-muted ${align === 'left' ? 'mt-4' : ''}`}>{children}</p> : null}
    </Reveal>
  );
}
