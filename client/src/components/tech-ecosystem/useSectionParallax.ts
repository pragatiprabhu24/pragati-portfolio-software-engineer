import { useEffect, type RefObject } from 'react';
import { gsap, ScrollTrigger, registerGsap } from '@/animations/gsap';

export function shouldEnableParallax(reducedMotion: boolean, isCoarsePointer: boolean): boolean {
  return !reducedMotion && !isCoarsePointer;
}

interface SectionParallaxOptions {
  reducedMotion: boolean;
  isCoarsePointer: boolean;
  /** Total vertical travel in pixels across the section's full scroll range. */
  distance?: number;
}

// Subtle scroll-linked drift for a background layer: GSAP's `scrub` ties the
// tween directly to scroll position (no React state, no re-render). Disabled
// entirely for reduced-motion or touch devices per the spec's mobile/perf
// requirements — GSAP does not auto-respect prefers-reduced-motion the way
// Framer Motion's MotionConfig does, so this hook is the explicit gate.
export function useSectionParallax(ref: RefObject<HTMLElement>, options: SectionParallaxOptions) {
  const { reducedMotion, isCoarsePointer, distance = 36 } = options;

  useEffect(() => {
    if (!shouldEnableParallax(reducedMotion, isCoarsePointer)) return;
    const el = ref.current;
    if (!el) return;

    registerGsap();
    const trigger = el.closest('section') ?? el;
    const tween = gsap.fromTo(
      el,
      { y: -distance / 2 },
      {
        y: distance / 2,
        ease: 'none',
        scrollTrigger: { trigger, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );

    return () => {
      const st = ScrollTrigger.getById(tween.scrollTrigger?.vars.id ?? '');
      st?.kill();
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [ref, reducedMotion, isCoarsePointer, distance]);
}
