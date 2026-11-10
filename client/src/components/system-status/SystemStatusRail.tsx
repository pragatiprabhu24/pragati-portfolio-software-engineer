import { useRef } from 'react';
import { NAV_ITEMS, NAV_SECTION_IDS } from '@/config/nav';
import { useActiveSection } from '@/hooks/useActiveSection';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useScrollFillProgress } from './useScrollFillProgress';

// A "developer dashboard" reading of scroll position: which section is
// active (reusing the same IntersectionObserver-based hook the Navbar
// already uses — no duplicate section-tracking logic) plus a continuous
// scroll-percentage fill bar driven entirely off the DOM (see
// useScrollFillProgress) so scrolling causes zero React re-renders.
export function SystemStatusRail() {
  const active = useActiveSection(NAV_SECTION_IDS);
  const reducedMotion = useReducedMotion();
  const activeIndex = active ? NAV_SECTION_IDS.indexOf(active) : 0;

  const cardFillRef = useRef<HTMLDivElement>(null);
  const cardLabelRef = useRef<HTMLSpanElement>(null);
  const barFillRef = useRef<HTMLDivElement>(null);
  const barLabelRef = useRef<HTMLSpanElement>(null);

  useScrollFillProgress(cardFillRef, cardLabelRef, reducedMotion);
  useScrollFillProgress(barFillRef, barLabelRef, reducedMotion);

  return (
    <>
      {/* Desktop: glass "system status" card, fixed to the right edge. */}
      <div
        className="glass-panel fixed right-6 top-1/2 z-30 hidden w-44 -translate-y-1/2 flex-col gap-4 rounded-2xl px-4 py-5 lg:flex"
        aria-hidden="true"
      >
        <span className="font-mono text-[0.55rem] uppercase tracking-[0.25em] text-fg-muted">System Status</span>
        <div className="flex flex-col gap-1">
          {NAV_ITEMS.map((item, i) => (
            <div key={item.id}>
              <div className="flex items-center gap-2.5">
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full transition-all duration-300 ${
                    i === activeIndex
                      ? 'scale-125 bg-accent shadow-[0_0_8px_rgb(var(--accent)/0.8)]'
                      : i < activeIndex
                        ? 'bg-accent/40'
                        : 'bg-fg-muted/20'
                  }`}
                />
                <span
                  className={`font-mono text-[0.6rem] uppercase tracking-wide transition-colors duration-300 ${
                    i === activeIndex ? 'text-accent' : i < activeIndex ? 'text-fg-muted/70' : 'text-fg-muted/30'
                  }`}
                >
                  {item.label}
                </span>
              </div>
              {i < NAV_ITEMS.length - 1 && (
                <div className={`ml-[2.5px] h-2 w-px ${i < activeIndex ? 'bg-accent/30' : 'bg-fg-muted/15'}`} />
              )}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-[0.55rem] uppercase tracking-wide text-fg-muted">Build</span>
          <div className="relative h-1 flex-1 overflow-hidden rounded-full bg-fg-muted/15">
            <div
              ref={cardFillRef}
              className="absolute inset-y-0 left-0 h-full origin-left rounded-full bg-accent"
              style={{ transform: 'scaleX(var(--fill-progress, 0))' }}
            />
          </div>
          <span ref={cardLabelRef} className="font-mono text-[0.6rem] text-accent">
            0%
          </span>
        </div>
      </div>

      {/* Mobile/tablet: slim top progress bar (spec: keep it usable, simpler than the rail). */}
      <div className="fixed inset-x-0 top-0 z-50 h-0.5 bg-fg-muted/10 lg:hidden" aria-hidden="true">
        <div
          ref={barFillRef}
          className="h-full origin-left bg-accent"
          style={{ transform: 'scaleX(var(--fill-progress, 0))' }}
        />
      </div>
      {/* Screen-reader-free progress readout for the mobile bar (visually hidden, mirrors the card's label so the smoke test can assert it exists regardless of breakpoint). */}
      <span ref={barLabelRef} className="sr-only">
        0%
      </span>
    </>
  );
}
