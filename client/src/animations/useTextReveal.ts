import { useEffect, useRef, type RefObject } from 'react';
import { gsap, registerGsap } from './gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function useTextReveal<T extends HTMLElement>(text: string): RefObject<T> {
  const ref = useRef<T>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node || reducedMotion) return;

    registerGsap();
    const words = text.split(' ');
    // Build spans via safe DOM APIs (not innerHTML from raw text) so
    // admin-authored content containing `<`/`>` can never be parsed as markup.
    const fragment = document.createDocumentFragment();
    words.forEach((word, index) => {
      const span = document.createElement('span');
      span.style.display = 'inline-block';
      span.style.opacity = '0';
      span.style.transform = 'translateY(1em)';
      span.textContent = word;
      fragment.appendChild(span);
      if (index < words.length - 1) {
        fragment.appendChild(document.createTextNode(' '));
      }
    });
    node.replaceChildren(fragment);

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
  }, [reducedMotion, text]);

  return ref;
}
