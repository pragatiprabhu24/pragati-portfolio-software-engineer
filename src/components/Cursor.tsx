import { useEffect, useRef, useState } from 'react';
import { shouldEnableCursor } from './shouldEnableCursor';

export function Cursor() {
  const [enabled] = useState(shouldEnableCursor);
  const [hovering, setHovering] = useState(false);
  const dotRef = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!enabled) return;

    document.body.classList.add('custom-cursor-active');

    function handlePointerMove(event: PointerEvent) {
      target.current = { x: event.clientX, y: event.clientY };
      const hoverTarget = (event.target as HTMLElement).closest('[data-cursor="hover"]');
      setHovering(Boolean(hoverTarget));
    }

    let frame: number;
    function tick() {
      current.current.x += (target.current.x - current.current.x) * 0.2;
      current.current.y += (target.current.y - current.current.y) * 0.2;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${current.current.x}px, ${current.current.y}px, 0)`;
      }
      frame = requestAnimationFrame(tick);
    }

    window.addEventListener('pointermove', handlePointerMove);
    frame = requestAnimationFrame(tick);
    return () => {
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('pointermove', handlePointerMove);
      cancelAnimationFrame(frame);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[200] -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent transition-[width,height] duration-200"
      style={{ width: hovering ? 48 : 10, height: hovering ? 48 : 10 }}
    />
  );
}
