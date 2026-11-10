import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useIsCoarsePointer } from '@/hooks/useIsCoarsePointer';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { FloatingTechIcons } from '@/components/tech-ecosystem/FloatingTechIcons';
import { FloatingGlassPanel } from '@/components/tech-ecosystem/FloatingGlassPanel';
import { useSectionParallax } from '@/components/tech-ecosystem/useSectionParallax';

const PARTICLES = [
  { top: '10%', left: '6%', delay: 0 },
  { top: '18%', left: '88%', delay: 0.5 },
  { top: '55%', left: '92%', delay: 1.1 },
  { top: '80%', left: '10%', delay: 0.3 },
  { top: '38%', left: '3%', delay: 1.6 },
  { top: '70%', left: '80%', delay: 0.8 },
];

const CODE_FRAGMENTS = [
  { text: '</>', top: '14%', left: '10%', delay: 0 },
  { text: '{ }', top: '78%', left: '88%', delay: 0.4 },
  { text: '=>', top: '85%', left: '8%', delay: 0.9 },
  { text: '01', top: '20%', left: '90%', delay: 1.3 },
  { text: 'const', top: '50%', left: '4%', delay: 0.6 },
];

export function AmbientBackground() {
  const isCoarsePointer = useIsCoarsePointer();
  const glowRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const parallaxRef = useRef<HTMLDivElement>(null);
  useSectionParallax(parallaxRef, { reducedMotion, isCoarsePointer });

  useEffect(() => {
    if (isCoarsePointer) return;
    const section = glowRef.current?.closest('section');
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
    <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-[#050912]">
      {/* Technical grid. */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: 'linear-gradient(#f2f1ed 1px, transparent 1px), linear-gradient(90deg, #f2f1ed 1px, transparent 1px)',
          backgroundSize: '46px 46px',
        }}
      />

      {/* Soft static ambient lighting — green + purple. */}
      <div className="absolute left-[8%] top-[12%] h-[26rem] w-[26rem] rounded-full bg-emerald-500/[0.06] blur-[130px]" />
      <div className="absolute right-[10%] top-[38%] h-[30rem] w-[30rem] rounded-full bg-accent/[0.08] blur-[130px]" />
      <div className="absolute bottom-[8%] left-1/3 h-[22rem] w-[22rem] rounded-full bg-emerald-500/[0.04] blur-[130px]" />

      {/* Cursor-following glow (desktop only). */}
      {!isCoarsePointer && (
        <div
          ref={glowRef}
          className="absolute inset-0 opacity-60 transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(560px circle at var(--glow-x, 50%) var(--glow-y, 40%), rgb(var(--accent) / 0.08), transparent 70%)',
          }}
        />
      )}

      {/* Tiny floating particles — hidden on small screens to reduce visual noise. */}
      <div className="hidden sm:block">
        {PARTICLES.map((particle, index) => (
          <motion.span
            key={index}
            className="absolute h-1 w-1 rounded-full bg-fg/40"
            style={{ top: particle.top, left: particle.left }}
            animate={{ y: [0, -16, 0], opacity: [0.2, 0.6, 0.2] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: particle.delay }}
          />
        ))}
      </div>

      {/* Floating code fragments around the edges. */}
      <div className="hidden lg:block">
        {CODE_FRAGMENTS.map((fragment) => (
          <motion.span
            key={fragment.text}
            className="absolute select-none font-mono text-xs text-fg/[0.08]"
            style={{ top: fragment.top, left: fragment.left }}
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: fragment.delay }}
          >
            {fragment.text}
          </motion.span>
        ))}
      </div>

      <div ref={parallaxRef} className="absolute inset-0">
        <FloatingTechIcons seed="hero" count={7} />
        <FloatingGlassPanel seed="hero" count={2} />
        <FloatingGlassPanel seed="hero-fg" count={1} size="large" />
      </div>
    </div>
  );
}
