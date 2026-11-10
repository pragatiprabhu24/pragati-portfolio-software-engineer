import { useEffect, useRef } from 'react';
import { animate, useInView } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

// Writes the tweened value directly to the element's textContent rather
// than through React state, so the count-up never triggers a re-render.
export function useCountUp(target: number, durationSeconds = 1.4) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node || !inView) return;

    if (reducedMotion) {
      node.textContent = String(target);
      return;
    }

    const controls = animate(0, target, {
      duration: durationSeconds,
      ease: 'easeOut',
      onUpdate: (value) => {
        node.textContent = String(Math.round(value));
      },
    });

    return () => controls.stop();
  }, [inView, target, durationSeconds, reducedMotion]);

  return ref;
}
