import { useEffect, useRef, type RefObject } from 'react';
import { gsap } from './gsap';

function isCoarsePointer(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
}

export function useMagnetic<T extends HTMLElement>(strength = 24): RefObject<T> {
  const ref = useRef<T>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || isCoarsePointer()) return;

    function handleMove(event: PointerEvent) {
      const rect = node!.getBoundingClientRect();
      const x = event.clientX - (rect.left + rect.width / 2);
      const y = event.clientY - (rect.top + rect.height / 2);
      gsap.to(node, { x: x * (strength / 100), y: y * (strength / 100), duration: 0.3, ease: 'power2.out' });
    }

    function handleLeave() {
      gsap.to(node, { x: 0, y: 0, duration: 0.4, ease: 'power2.out' });
    }

    node.addEventListener('pointermove', handleMove);
    node.addEventListener('pointerleave', handleLeave);
    return () => {
      node.removeEventListener('pointermove', handleMove);
      node.removeEventListener('pointerleave', handleLeave);
    };
  }, [strength]);

  return ref;
}
