import { useRef } from 'react';
import { motion } from 'framer-motion';
import { useIsCoarsePointer } from '@/hooks/useIsCoarsePointer';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { FloatingTechIcons } from '@/components/tech-ecosystem/FloatingTechIcons';
import { DeveloperGridNodes } from '@/components/tech-ecosystem/DeveloperGridNodes';
import { useSectionParallax } from '@/components/tech-ecosystem/useSectionParallax';

const PARTICLES = [
  { top: '8%', left: '12%', delay: 0 },
  { top: '22%', left: '85%', delay: 0.6 },
  { top: '48%', left: '6%', delay: 1.2 },
  { top: '62%', left: '92%', delay: 0.3 },
  { top: '80%', left: '18%', delay: 1.6 },
  { top: '90%', left: '78%', delay: 0.9 },
];

const CODE_FRAGMENTS = [
  { text: '</>', top: '15%', left: '5%', delay: 0 },
  { text: '{ }', top: '35%', left: '90%', delay: 0.5 },
  { text: 'async', top: '70%', left: '4%', delay: 1 },
  { text: '=>', top: '85%', left: '88%', delay: 0.8 },
];

export function ExperienceBackground() {
  const isCoarsePointer = useIsCoarsePointer();
  const reducedMotion = useReducedMotion();
  const parallaxRef = useRef<HTMLDivElement>(null);
  useSectionParallax(parallaxRef, { reducedMotion, isCoarsePointer });

  return (
    <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-[#050912]">
      <div className="absolute inset-0 bg-gradient-to-b from-[#050912] via-[#060b16] to-[#050912]" />
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(#f2f1ed 1px, transparent 1px), linear-gradient(90deg, #f2f1ed 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <div className="absolute left-1/3 top-1/4 h-[26rem] w-[26rem] -translate-x-1/2 rounded-full bg-accent/[0.06] blur-[130px]" />
      <div className="absolute bottom-1/4 right-1/3 h-[24rem] w-[24rem] translate-x-1/2 rounded-full bg-accent/[0.04] blur-[130px]" />
      <div className="absolute left-1/2 top-2/3 h-[22rem] w-[22rem] -translate-x-1/2 rounded-full bg-accent/[0.04] blur-[130px]" />

      <div className="hidden sm:block">
        {PARTICLES.map((particle, i) => (
          <motion.span
            key={i}
            className="absolute h-1 w-1 rounded-full bg-accent/40"
            style={{ top: particle.top, left: particle.left }}
            animate={{ y: [0, -14, 0], opacity: [0.2, 0.6, 0.2] }}
            transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut', delay: particle.delay }}
          />
        ))}
      </div>

      <div className="hidden lg:block">
        {CODE_FRAGMENTS.map((fragment) => (
          <motion.span
            key={fragment.text}
            className="absolute select-none font-mono text-xs text-fg/[0.07]"
            style={{ top: fragment.top, left: fragment.left }}
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: fragment.delay }}
          >
            {fragment.text}
          </motion.span>
        ))}
      </div>

      <div ref={parallaxRef} className="absolute inset-0">
        <FloatingTechIcons seed="experience" count={6} />
        <DeveloperGridNodes seed="experience" count={4} />
      </div>
    </div>
  );
}
