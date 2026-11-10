import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useIsCoarsePointer } from '@/hooks/useIsCoarsePointer';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { FloatingTechIcons } from '@/components/tech-ecosystem/FloatingTechIcons';
import { DeveloperGridNodes } from '@/components/tech-ecosystem/DeveloperGridNodes';
import { useSectionParallax } from '@/components/tech-ecosystem/useSectionParallax';

const CODE_FRAGMENTS = [
  { text: 'function()', top: '10%', left: '6%', delay: 0 },
  { text: '=> {}', top: '82%', left: '90%', delay: 0.5 },
  { text: 'async', top: '65%', left: '4%', delay: 1.1 },
  { text: '01', top: '18%', left: '92%', delay: 0.8 },
];

export function DnaBackground() {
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
      <div className="absolute inset-0 bg-gradient-to-b from-[#050912] via-[#060b16] to-[#050912]" />

      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: 'linear-gradient(#f2f1ed 1px, transparent 1px), linear-gradient(90deg, #f2f1ed 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <div className="absolute left-1/4 top-1/4 h-[26rem] w-[26rem] rounded-full bg-accent/[0.06] blur-[130px]" />
      <div className="absolute bottom-1/4 right-1/4 h-[24rem] w-[24rem] rounded-full bg-accent/[0.04] blur-[130px]" />

      {!isCoarsePointer && (
        <div
          ref={glowRef}
          className="absolute inset-0 opacity-50 transition-opacity duration-500"
          style={{
            background: 'radial-gradient(520px circle at var(--glow-x, 50%) var(--glow-y, 40%), rgb(var(--accent) / 0.08), transparent 70%)',
          }}
        />
      )}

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
        <FloatingTechIcons seed="about" count={5} />
        <DeveloperGridNodes seed="about" count={5} />
      </div>
    </div>
  );
}
