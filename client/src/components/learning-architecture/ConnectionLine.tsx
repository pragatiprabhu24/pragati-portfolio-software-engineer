import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

interface ConnectionLineProps {
  reducedMotion: boolean;
}

const PARTICLE_DELAYS = [0, 1.2, 2.4];

export function ConnectionLine({ reducedMotion }: ConnectionLineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  // Gates the continuous particle loop so it only animates while this part
  // of the section is actually on screen.
  const inView = useInView(containerRef, { amount: 0.15 });

  return (
    <div ref={containerRef} aria-hidden="true" className="relative mx-6 hidden w-px shrink-0 lg:block">
      <div className="absolute inset-0 w-px bg-border" />
      <motion.div
        className="absolute inset-0 w-px origin-top bg-accent"
        initial={{ scaleY: 0 }}
        whileInView={{ scaleY: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        style={{ boxShadow: '0 0 10px rgb(var(--accent) / 0.5)' }}
      />

      {!reducedMotion &&
        inView &&
        PARTICLE_DELAYS.map((delay, i) => (
          <motion.span
            key={i}
            className="absolute left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-accent shadow-[0_0_8px_rgb(var(--accent)/0.8)]"
            animate={{ top: ['0%', '100%'], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'linear', delay }}
          />
        ))}
    </div>
  );
}
