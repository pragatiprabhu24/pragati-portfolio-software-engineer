import { useEffect, useRef } from 'react';
import { gsap, registerGsap } from '@/animations/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { TIMELINE } from './aboutDnaContent';

export function EvolutionTimeline() {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const progress = progressRef.current;
    if (!section || !progress || reducedMotion) return;

    registerGsap();
    const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
    gsap.set(progress, { scaleX: isDesktop ? 0 : 1, scaleY: isDesktop ? 1 : 0, transformOrigin: isDesktop ? 'left center' : 'top center' });

    const animation = gsap.to(progress, {
      [isDesktop ? 'scaleX' : 'scaleY']: 1,
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top 75%', end: 'bottom 60%', scrub: true },
    });

    return () => {
      animation.scrollTrigger?.kill();
      animation.kill();
    };
  }, [reducedMotion]);

  return (
    <div ref={sectionRef} className="mx-auto w-full max-w-4xl">
      <h3 className="text-center font-heading text-2xl font-semibold uppercase tracking-tight text-fg sm:text-3xl">
        My developer evolution
      </h3>

      <div className="mx-auto mt-8 w-fit rounded-xl border border-border bg-bg-surface/40 px-5 py-3 font-mono text-xs text-fg-muted">
        <span className="text-accent">$</span> git log --developer
      </div>

      <div className="relative mt-10">
        {/* Base line + scroll-scrubbed glowing progress line. */}
        <div className="absolute left-3 top-0 h-full w-px bg-border lg:left-0 lg:top-6 lg:h-px lg:w-full" />
        <div
          ref={progressRef}
          className="absolute left-3 top-0 h-full w-px bg-accent shadow-[0_0_10px_rgb(var(--accent)/0.7)] lg:left-0 lg:top-6 lg:h-px lg:w-full"
        />

        <div className="flex flex-col gap-8 lg:flex-row lg:justify-between lg:gap-4">
          {TIMELINE.map((entry) => (
            <div key={entry.year} className="relative pl-10 lg:flex lg:flex-col lg:items-center lg:pl-0 lg:text-center">
              <span className="absolute left-0 top-1 h-2.5 w-2.5 -translate-x-1/2 rounded-full border border-accent bg-bg lg:static lg:left-auto lg:top-auto lg:mb-4 lg:translate-x-0" />
              <p className="font-mono text-xs text-accent">commit {entry.year}</p>
              <p className="mt-1 text-sm text-fg-muted lg:mt-2 lg:max-w-[9rem]">→ {entry.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
