import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useIsCoarsePointer } from '@/hooks/useIsCoarsePointer';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { DeveloperGridNodes } from '@/components/tech-ecosystem/DeveloperGridNodes';
import { useSectionParallax } from '@/components/tech-ecosystem/useSectionParallax';

const DOTS = [
  { top: '12%', left: '8%', delay: 0 },
  { top: '22%', left: '82%', delay: 0.6 },
  { top: '68%', left: '92%', delay: 1.2 },
  { top: '85%', left: '15%', delay: 0.3 },
  { top: '45%', left: '4%', delay: 1.6 },
  { top: '38%', left: '70%', delay: 0.9 },
  { top: '78%', left: '55%', delay: 2.1 },
];

// Direct DOM style mutation (not React state) for the cursor-follow glow, same
// technique the site's custom Cursor component already uses — avoids a
// re-render on every pointermove.
export function ContactBackground() {
  const isCoarsePointer = useIsCoarsePointer();
  const glowRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const parallaxRef = useRef<HTMLDivElement>(null);
  useSectionParallax(parallaxRef, { reducedMotion, isCoarsePointer });

  useEffect(() => {
    if (isCoarsePointer) return;
    const section = glowRef.current?.parentElement;
    if (!section) return;

    function handleMove(event: PointerEvent) {
      const rect = section!.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      glowRef.current?.style.setProperty('--glow-x', `${x}%`);
      glowRef.current?.style.setProperty('--glow-y', `${y}%`);
    }

    section.addEventListener('pointermove', handleMove);
    return () => section.removeEventListener('pointermove', handleMove);
  }, [isCoarsePointer]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {/* Subtle technical grid. */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'linear-gradient(rgb(var(--fg)) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--fg)) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Soft static radial gradients. */}
      <div className="absolute -left-32 top-0 h-[32rem] w-[32rem] rounded-full bg-accent/10 blur-[120px]" />
      <div className="absolute -right-32 bottom-0 h-[28rem] w-[28rem] rounded-full bg-accent/[0.08] blur-[120px]" />

      {/* Cursor-following glow (desktop only). */}
      {!isCoarsePointer && (
        <div
          ref={glowRef}
          className="absolute inset-0 opacity-40 transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(480px circle at var(--glow-x, 50%) var(--glow-y, 50%), rgb(var(--accent) / 0.12), transparent 70%)',
          }}
        />
      )}

      {/* Tiny floating dots. */}
      {DOTS.map((dot, index) => (
        <motion.span
          key={index}
          className="absolute h-1 w-1 rounded-full bg-accent/50"
          style={{ top: dot.top, left: dot.left }}
          animate={{ y: [0, -14, 0], opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: dot.delay }}
        />
      ))}

      <div ref={parallaxRef} className="absolute inset-0">
        <DeveloperGridNodes seed="contact" count={3} />
      </div>
    </div>
  );
}
