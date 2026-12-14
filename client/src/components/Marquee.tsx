import { Sparkle } from 'lucide-react';
import type { CSSProperties } from 'react';

interface MarqueeProps {
  items: readonly string[];
  reverse?: boolean;
  speed?: number;
  className?: string;
  style?: CSSProperties;
}

/** An endless, pause-on-hover ribbon of words. Purely decorative. */
export function Marquee({ items, reverse = false, speed = 40, className = '', style }: MarqueeProps) {
  const row = [...items, ...items];
  return (
    <div aria-hidden className={`marquee overflow-hidden ${className}`} style={style}>
      <div
        className="marquee-track flex w-max items-center gap-8"
        style={{ ['--marquee-speed' as string]: `${speed}s`, animationDirection: reverse ? 'reverse' : 'normal' }}
      >
        {row.map((item, i) => (
          <span key={`${item}-${i}`} className="flex items-center gap-8 whitespace-nowrap">
            <span>{item}</span>
            <Sparkle className="size-4 shrink-0 fill-current text-accent" />
          </span>
        ))}
      </div>
    </div>
  );
}
