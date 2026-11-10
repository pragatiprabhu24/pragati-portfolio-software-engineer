import { useEffect, useRef } from 'react';
import { gsap, registerGsap } from '@/animations/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { TimelineEntry } from './TimelineEntry';
import type { Experience } from '@/types';

interface ExperienceTimelineProps {
  experiences: Experience[];
}

export function ExperienceTimeline({ experiences }: ExperienceTimelineProps) {
  const reducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const glow = glowRef.current;
    if (!track || !glow || reducedMotion) return;

    registerGsap();
    gsap.set(glow, { scaleY: 0, transformOrigin: 'top center' });

    const animation = gsap.to(glow, {
      scaleY: 1,
      ease: 'none',
      scrollTrigger: { trigger: track, start: 'top 75%', end: 'bottom 60%', scrub: true },
    });

    return () => {
      animation.scrollTrigger?.kill();
      animation.kill();
    };
  }, [reducedMotion]);

  return (
    <div ref={trackRef} className="relative mx-auto w-full max-w-4xl">
      {/* Base vertical line. */}
      <div aria-hidden="true" className="absolute left-3 top-0 h-full w-px bg-border lg:left-1/2" />
      {/* Progressively-lit glow line, scroll-scrubbed. */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="absolute left-3 top-0 h-full w-px bg-accent shadow-[0_0_10px_rgb(var(--accent)/0.7)] lg:left-1/2"
      />

      <div className="space-y-2">
        {experiences.map((experience, i) => (
          <TimelineEntry key={experience.id} experience={experience} side={i % 2 === 0 ? 'left' : 'right'} />
        ))}
      </div>
    </div>
  );
}
