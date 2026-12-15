import { useRef } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useScrollFillProgress } from './useScrollFillProgress';

// Slim top scroll-progress bar for mobile/tablet, driven entirely off the
// DOM (see useScrollFillProgress) so scrolling causes zero React re-renders.
export function SystemStatusRail() {
  const reducedMotion = useReducedMotion();

  const barFillRef = useRef<HTMLDivElement>(null);
  const barLabelRef = useRef<HTMLSpanElement>(null);

  useScrollFillProgress(barFillRef, barLabelRef, reducedMotion);

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-50 h-0.5 bg-fg-muted/10 lg:hidden" aria-hidden="true">
        <div
          ref={barFillRef}
          className="h-full origin-left bg-accent"
          style={{ transform: 'scaleX(var(--fill-progress, 0))' }}
        />
      </div>
      <span ref={barLabelRef} className="sr-only">
        0%
      </span>
    </>
  );
}
