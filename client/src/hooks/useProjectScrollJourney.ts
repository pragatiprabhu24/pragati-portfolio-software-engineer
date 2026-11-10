import { useEffect, useRef, useState, type RefObject } from 'react';
import { ScrollTrigger, registerGsap } from '@/animations/gsap';

interface ScrollJourneyResult {
  activeIndex: number;
  direction: 1 | -1;
  scrollToIndex: (index: number) => void;
}

// Pins the section and maps scroll progress across it onto a discrete project
// index, mirroring the scrub-driven-progress idiom used by useParallax and the
// Experience timeline's glow line. Only active on desktop (see `enabled`) —
// scroll-jacking a whole section is a poor fit for mobile viewports.
export function useProjectScrollJourney(
  pinRef: RefObject<HTMLElement | null>,
  count: number,
  enabled: boolean,
): ScrollJourneyResult {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  useEffect(() => {
    const node = pinRef.current;
    if (!node || !enabled || count <= 1) return;

    registerGsap();
    setActiveIndex(0);

    const trigger = ScrollTrigger.create({
      trigger: node,
      start: 'top top',
      end: () => `+=${count * window.innerHeight}`,
      pin: true,
      scrub: true,
      onUpdate: (self) => {
        const idx = Math.min(count - 1, Math.floor(self.progress * count));
        setActiveIndex((prev) => {
          if (idx !== prev) setDirection(idx > prev ? 1 : -1);
          return idx;
        });
      },
    });
    triggerRef.current = trigger;

    return () => {
      trigger.kill();
      triggerRef.current = null;
    };
  }, [pinRef, count, enabled]);

  function scrollToIndex(index: number) {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const progress = (index + 0.5) / count;
    const target = trigger.start + progress * (trigger.end - trigger.start);
    window.scrollTo({ top: target, behavior: 'smooth' });
  }

  return { activeIndex, direction, scrollToIndex };
}
