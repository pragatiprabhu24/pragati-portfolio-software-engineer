import { useRef } from 'react';
import { motion } from 'framer-motion';
import { useIsCoarsePointer } from '@/hooks/useIsCoarsePointer';
import { FloatingTechIcons } from '@/components/tech-ecosystem/FloatingTechIcons';
import { useSectionParallax } from '@/components/tech-ecosystem/useSectionParallax';

const PARTICLES = [
  { top: '10%', left: '8%', delay: 0 },
  { top: '25%', left: '92%', delay: 1.2 },
  { top: '55%', left: '4%', delay: 2.1 },
  { top: '78%', left: '90%', delay: 0.6 },
  { top: '92%', left: '15%', delay: 1.7 },
];

interface LearningArchBackgroundProps {
  reducedMotion: boolean;
}

export function LearningArchBackground({ reducedMotion }: LearningArchBackgroundProps) {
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

      <div className="absolute left-1/2 top-1/4 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-accent/[0.04] blur-[150px]" />

      {!reducedMotion && (
        <div ref={parallaxRef} className="absolute inset-0">
          <div className="hidden sm:block">
            {PARTICLES.map((particle, i) => (
              <motion.span
                key={i}
                className="absolute h-1 w-1 rounded-full bg-accent/25"
                style={{ top: particle.top, left: particle.left }}
                animate={{ y: [0, -18, 0], opacity: [0.1, 0.35, 0.1] }}
                transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut', delay: particle.delay }}
              />
            ))}
          </div>
          <FloatingTechIcons seed="courses" count={4} />
        </div>
      )}
    </div>
  );
}
