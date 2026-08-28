import { useEffect, useRef, type RefObject } from 'react';
import { gsap, registerGsap } from './gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface Options {
  y?: number;
  duration?: number;
}

export function useScrollReveal<T extends HTMLElement>(options: Options = {}): RefObject<T> {
  const ref = useRef<T>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node || reducedMotion) return;

    registerGsap();
    const animation = gsap.fromTo(
      node,
      { opacity: 0, y: options.y ?? 32 },
      {
        opacity: 1,
        y: 0,
        duration: options.duration ?? 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: node, start: 'top 85%' },
      },
    );

    return () => {
      animation.scrollTrigger?.kill();
      animation.kill();
    };
  }, [reducedMotion, options.y, options.duration]);

  return ref;
}
