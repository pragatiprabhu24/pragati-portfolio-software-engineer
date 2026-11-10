import { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { ExperienceCard } from './ExperienceCard';
import type { Experience } from '@/types';

interface TimelineEntryProps {
  experience: Experience;
  side: 'left' | 'right';
}

// Desktop-only check, read once at mount (a device's pointer/viewport class
// doesn't change mid-session) — same pattern as useIsCoarsePointer elsewhere
// in this codebase. On mobile the timeline moves to the left edge and every
// card sits to its right, regardless of the alternating `side` it was assigned.
function useIsDesktopLayout(): boolean {
  const [isDesktop] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches);
  return isDesktop;
}

export function TimelineEntry({ experience, side }: TimelineEntryProps) {
  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktopLayout();
  const nodeRef = useRef<HTMLSpanElement>(null);
  // Node activation is driven by the same "middle of viewport" intersection
  // as the card's own entrance, and reverses when scrolling back up (once: false).
  const nodeInView = useInView(nodeRef, { once: false, margin: '-45% 0px -45% 0px' });

  const effectiveSide = isDesktop ? side : 'right';
  const offsetX = effectiveSide === 'left' ? -120 : 120;

  return (
    <div className="relative py-4">
      <motion.span
        ref={nodeRef}
        animate={{
          scale: nodeInView ? 1.2 : 1,
          boxShadow: nodeInView ? '0 0 18px rgb(var(--accent) / 0.8)' : '0 0 0px rgb(var(--accent) / 0)',
        }}
        transition={{ duration: 0.4 }}
        className={`absolute top-8 z-10 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 bg-bg ${
          nodeInView ? 'border-accent bg-accent' : 'border-accent/40'
        } ${isDesktop ? 'left-1/2' : 'left-3'}`}
      />

      <span
        aria-hidden="true"
        className={`absolute top-8 h-px bg-accent/40 ${
          !isDesktop ? 'left-3 w-8' : effectiveSide === 'left' ? 'right-1/2 w-12' : 'left-1/2 w-12'
        }`}
      />

      <div className={`flex ${isDesktop ? (effectiveSide === 'left' ? 'justify-start' : 'justify-end') : 'justify-end'}`}>
        <motion.div
          initial={reducedMotion ? undefined : { opacity: 0, x: offsetX, scale: 0.92, filter: 'blur(6px)' }}
          whileInView={reducedMotion ? undefined : { opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
          viewport={{ once: false, margin: '-45% 0px -45% 0px' }}
          transition={{ duration: 0.75, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className={isDesktop ? 'w-full max-w-[44%]' : 'ml-12 w-full'}
        >
          <ExperienceCard experience={experience} />
        </motion.div>
      </div>
    </div>
  );
}
