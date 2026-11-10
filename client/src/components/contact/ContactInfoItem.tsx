import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';

export type ContactInfoHoverEffect = 'envelope' | 'pulse' | 'terminal' | 'slide' | 'none';

interface ContactInfoItemProps {
  icon: ReactNode;
  label: string;
  value: string;
  href?: string;
  effect: ContactInfoHoverEffect;
}

const ICON_VARIANTS: Record<ContactInfoHoverEffect, Variants> = {
  envelope: { rest: { y: 0, rotate: 0 }, hover: { y: [0, -3, 0], rotate: [0, -8, 0], transition: { duration: 0.6 } } },
  pulse: { rest: { scale: 1 }, hover: { scale: [1, 1.18, 1], transition: { duration: 0.7, repeat: Infinity } } },
  terminal: { rest: { scale: 1 }, hover: { scale: [1, 1.1, 1], transition: { duration: 0.5 } } },
  slide: { rest: { x: 0 }, hover: { x: [0, 4, 0], transition: { duration: 0.5 } } },
  none: { rest: {}, hover: {} },
};

export function ContactInfoItem({ icon, label, value, href, effect }: ContactInfoItemProps) {
  const [hovering, setHovering] = useState(false);

  const content = (
    <>
      <motion.span
        variants={ICON_VARIANTS[effect]}
        animate={hovering ? 'hover' : 'rest'}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-bg-surface text-accent"
      >
        {icon}
      </motion.span>
      <span className="min-w-0">
        <span className="block text-xs uppercase tracking-[0.12em] text-fg-muted">{label}</span>
        <span className="flex items-center gap-1 truncate font-medium text-fg">
          {value}
          {effect === 'terminal' && (
            <motion.span
              aria-hidden="true"
              className="inline-block h-4 w-[2px] bg-accent"
              animate={hovering ? { opacity: [1, 0, 1] } : { opacity: 0 }}
              transition={{ duration: 0.8, repeat: Infinity }}
            />
          )}
        </span>
      </span>
    </>
  );

  const className =
    'group flex items-center gap-4 rounded-xl border border-transparent px-3 py-2 -mx-3 transition-colors hover:border-border hover:bg-bg-surface/60';

  if (href) {
    return (
      <a
        href={href}
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        target={href.startsWith('http') ? '_blank' : undefined}
        rel={href.startsWith('http') ? 'noreferrer' : undefined}
        className={className}
        data-cursor="hover"
      >
        {content}
      </a>
    );
  }

  return (
    <div onMouseEnter={() => setHovering(true)} onMouseLeave={() => setHovering(false)} className={className}>
      {content}
    </div>
  );
}
