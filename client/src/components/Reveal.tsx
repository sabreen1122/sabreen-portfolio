import { motion, type Variants } from 'framer-motion';
import type { ReactNode } from 'react';

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

type Tag = 'div' | 'li' | 'ul' | 'ol' | 'p' | 'header';

interface RevealProps {
  children: ReactNode;
  className?: string;
  as?: Tag;
  delay?: number;
}

/** Fades content up the first time it scrolls into view. */
export function Reveal({ children, className, as = 'div', delay = 0 }: RevealProps) {
  const Component = motion[as];
  return (
    <Component
      className={className}
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: false, margin: '0px 0px -12% 0px' }}
      transition={{ delay }}
    >
      {children}
    </Component>
  );
}

/** Parent that staggers its <RevealItem> children. */
export function RevealGroup({ children, className, as = 'div' }: Omit<RevealProps, 'delay'>) {
  const Component = motion[as];
  return (
    <Component
      className={className}
      variants={stagger}
      initial="hidden"
      whileInView="show"
      viewport={{ once: false, margin: '0px 0px -10% 0px' }}
    >
      {children}
    </Component>
  );
}

export function RevealItem({ children, className, as = 'div' }: Omit<RevealProps, 'delay'>) {
  const Component = motion[as];
  return (
    <Component className={className} variants={fadeUp}>
      {children}
    </Component>
  );
}
