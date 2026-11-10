import { useRef } from 'react';
import { motion } from 'framer-motion';
import { useIsCoarsePointer } from '@/hooks/useIsCoarsePointer';
import { FloatingTechIcons } from '@/components/tech-ecosystem/FloatingTechIcons';
import { useSectionParallax } from '@/components/tech-ecosystem/useSectionParallax';

const PARTICLES = [
  { top: '8%', left: '12%', delay: 0 },
  { top: '30%', left: '88%', delay: 1 },
  { top: '55%', left: '6%', delay: 2 },
  { top: '75%', left: '90%', delay: 0.5 },
  { top: '92%', left: '20%', delay: 1.6 },
];

interface EducationBackgroundProps {
  reducedMotion: boolean;
}

export function EducationBackground({ reducedMotion }: EducationBackgroundProps) {
  const isCoarsePointer = useIsCoarsePointer();
  const parallaxRef = useRef<HTMLDivElement>(null);
  useSectionParallax(parallaxRef, { reducedMotion, isCoarsePointer });

  return (
    <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-[#05070D]">
      <div className="absolute inset-0 bg-gradient-to-b from-[#05070D] via-[#070a12] to-[#05070D]" />

      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(#f2f1ed 1px, transparent 1px), linear-gradient(90deg, #f2f1ed 1px, transparent 1px)',
          backgroundSize: '52px 52px',
        }}
      />

      <div className="absolute left-1/2 top-1/3 h-[30rem] w-[30rem] -translate-x-1/2 rounded-full bg-accent/[0.05] blur-[150px]" />

      {!reducedMotion && (
        <div ref={parallaxRef} className="absolute inset-0">
          <div className="hidden sm:block">
            {PARTICLES.map((particle, i) => (
              <motion.span
                key={i}
                className="absolute h-1 w-1 rounded-full bg-accent/30"
                style={{ top: particle.top, left: particle.left }}
                animate={{ y: [0, -20, 0], opacity: [0.1, 0.4, 0.1] }}
                transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: particle.delay }}
              />
            ))}
          </div>
          <FloatingTechIcons seed="education" count={4} />
        </div>
      )}

      <div className="absolute right-4 top-4 hidden font-mono text-[0.65rem] uppercase tracking-[0.15em] text-fg-muted/30 sm:block lg:right-8 lg:top-8">
        system status: learning
      </div>
    </div>
  );
}
