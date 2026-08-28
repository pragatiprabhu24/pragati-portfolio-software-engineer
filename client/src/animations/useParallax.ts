import { useEffect, useRef, type RefObject } from 'react';
import { gsap, registerGsap } from './gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function useParallax<T extends HTMLElement>(speed = 0.3): RefObject<T> {
  const ref = useRef<T>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node || reducedMotion) return;

    registerGsap();
    const animation = gsap.to(node, {
      yPercent: speed * 100,
      ease: 'none',
      scrollTrigger: { trigger: node, start: 'top bottom', end: 'bottom top', scrub: true },
    });

    return () => {
      animation.scrollTrigger?.kill();
      animation.kill();
    };
  }, [reducedMotion, speed]);

  return ref;
}
