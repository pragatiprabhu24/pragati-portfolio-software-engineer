import { useEffect, useRef, type RefObject } from 'react';
import { gsap, registerGsap } from './gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function useTextReveal<T extends HTMLElement>(): RefObject<T> {
  const ref = useRef<T>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node || reducedMotion) return;

    registerGsap();
    const words = node.textContent?.split(' ') ?? [];
    node.innerHTML = words
      .map((word) => `<span style="display:inline-block;opacity:0;transform:translateY(1em)">${word}</span>`)
      .join(' ');

    const spans = node.querySelectorAll('span');
    const animation = gsap.to(spans, {
      opacity: 1,
      y: 0,
      duration: 0.6,
      stagger: 0.04,
      ease: 'power3.out',
    });

    return () => {
      animation.kill();
    };
  }, [reducedMotion]);

  return ref;
}
