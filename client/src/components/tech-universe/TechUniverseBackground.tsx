import { useRef } from 'react';
import { motion } from 'framer-motion';
import { useIsCoarsePointer } from '@/hooks/useIsCoarsePointer';
import { DeveloperGridNodes } from '@/components/tech-ecosystem/DeveloperGridNodes';
import { useSectionParallax } from '@/components/tech-ecosystem/useSectionParallax';

const PARTICLES = [
  { top: '12%', left: '10%', delay: 0 },
  { top: '20%', left: '85%', delay: 0.5 },
  { top: '48%', left: '4%', delay: 1 },
  { top: '65%', left: '92%', delay: 0.2 },
  { top: '82%', left: '18%', delay: 1.4 },
  { top: '88%', left: '78%', delay: 0.8 },
];

interface TechUniverseBackgroundProps {
  reducedMotion: boolean;
}

export function TechUniverseBackground({ reducedMotion }: TechUniverseBackgroundProps) {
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

      <div className="absolute left-1/2 top-1/2 h-[32rem] w-[32rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/[0.05] blur-[150px]" />

      {!reducedMotion && (
        <div className="hidden sm:block">
          {PARTICLES.map((particle, i) => (
            <motion.span
              key={i}
              className="absolute h-1 w-1 rounded-full bg-accent/40"
              style={{ top: particle.top, left: particle.left }}
              animate={{ y: [0, -16, 0], opacity: [0.15, 0.55, 0.15] }}
              transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: particle.delay }}
            />
          ))}
        </div>
      )}

      {/* Micro developer-flavored details. */}
      <div className="absolute left-4 top-4 hidden font-mono text-[0.65rem] text-fg-muted/30 sm:block lg:left-8 lg:top-8">
        stack.v1 / build.stable
      </div>
      <div className="absolute right-4 top-4 hidden items-center gap-1.5 font-mono text-[0.65rem] uppercase tracking-[0.15em] text-fg-muted/40 sm:flex lg:right-8 lg:top-8">
        <span className="h-1.5 w-1.5 rounded-full bg-accent/70" />
        System online
      </div>

      <div ref={parallaxRef} className="absolute inset-0">
        {!reducedMotion && <DeveloperGridNodes seed="skills" count={3} />}
      </div>
    </div>
  );
}
