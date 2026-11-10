import { useEffect, type RefObject } from 'react';
import { ScrollTrigger, registerGsap } from '@/animations/gsap';

// Drives the fill bar + percentage text via direct DOM mutation inside GSAP's
// onUpdate — never React state — so scrolling never triggers a re-render.
// Same "direct DOM style mutation instead of state" technique ContactBackground
// already uses for its cursor-follow glow.
export function useScrollFillProgress(
  fillRef: RefObject<HTMLElement>,
  labelRef: RefObject<HTMLElement>,
  reducedMotion: boolean,
) {
  useEffect(() => {
    registerGsap();
    const trigger = ScrollTrigger.create({
      start: 0,
      end: () => document.documentElement.scrollHeight - window.innerHeight,
      scrub: reducedMotion ? false : 0.3,
      onUpdate: (self) => {
        fillRef.current?.style.setProperty('--fill-progress', String(self.progress));
        if (labelRef.current) labelRef.current.textContent = `${Math.round(self.progress * 100)}%`;
      },
    });

    return () => trigger.kill();
  }, [fillRef, labelRef, reducedMotion]);
}
