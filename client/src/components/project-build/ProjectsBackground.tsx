import { useRef } from 'react';
import { motion } from 'framer-motion';
import { useIsCoarsePointer } from '@/hooks/useIsCoarsePointer';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { FloatingTechIcons } from '@/components/tech-ecosystem/FloatingTechIcons';
import { FloatingGlassPanel } from '@/components/tech-ecosystem/FloatingGlassPanel';
import { DeveloperGridNodes } from '@/components/tech-ecosystem/DeveloperGridNodes';
import { useSectionParallax } from '@/components/tech-ecosystem/useSectionParallax';

const PARTICLES = [
  { top: '10%', left: '8%', delay: 0 },
  { top: '25%', left: '90%', delay: 0.6 },
  { top: '55%', left: '5%', delay: 1.2 },
  { top: '70%', left: '92%', delay: 0.3 },
  { top: '88%', left: '15%', delay: 1.6 },
];

const CODE_FRAGMENTS = [
  { text: 'const', top: '12%', left: '4%', delay: 0 },
  { text: 'API.connect()', top: '30%', left: '88%', delay: 0.5 },
  { text: '{ }', top: '75%', left: '6%', delay: 1 },
  { text: '=>', top: '85%', left: '90%', delay: 0.8 },
];

export function ProjectsBackground() {
  const isCoarsePointer = useIsCoarsePointer();
  const reducedMotion = useReducedMotion();
  const parallaxRef = useRef<HTMLDivElement>(null);
  useSectionParallax(parallaxRef, { reducedMotion, isCoarsePointer });

  return (
    <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-[#05070D]">
      <div className="absolute inset-0 bg-gradient-to-b from-[#05070D] via-[#070a12] to-[#05070D]" />

      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(#f2f1ed 1px, transparent 1px), linear-gradient(90deg, #f2f1ed 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Very subtle moving scanline. */}
      <motion.div
        className="absolute inset-x-0 h-px bg-accent/10"
        animate={{ top: ['0%', '100%'] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
      />

      <div className="absolute left-1/4 top-1/3 h-[26rem] w-[26rem] -translate-x-1/2 rounded-full bg-accent/[0.05] blur-[130px]" />
      <div className="absolute bottom-1/4 right-1/4 h-[24rem] w-[24rem] rounded-full bg-accent/[0.04] blur-[130px]" />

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
            className="absolute select-none font-mono text-xs text-fg/[0.06]"
            style={{ top: fragment.top, left: fragment.left }}
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: fragment.delay }}
          >
            {fragment.text}
          </motion.span>
        ))}
      </div>

      <div ref={parallaxRef} className="absolute inset-0">
        <FloatingTechIcons seed="projects" count={8} />
        <FloatingGlassPanel seed="projects" count={3} />
        <DeveloperGridNodes seed="projects" count={6} />
        <FloatingGlassPanel seed="projects-fg" count={1} size="large" />
      </div>
    </div>
  );
}
