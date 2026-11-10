import { useEffect, useRef } from 'react';
import { gsap, registerGsap } from '@/animations/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { MINDSET_STAGES } from './aboutDnaContent';

export function MindsetJourney() {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const particleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const particle = particleRef.current;
    const cards = cardRefs.current.filter((el): el is HTMLDivElement => el !== null);
    if (!section || !particle || cards.length === 0 || reducedMotion) return;

    registerGsap();
    const firstCard = cards[0]!;
    gsap.set(cards, { opacity: 0.35 });
    gsap.set(particle, {
      opacity: 0,
      left: firstCard.offsetLeft + firstCard.offsetWidth / 2,
      top: firstCard.offsetTop + firstCard.offsetHeight / 2,
    });

    const timeline = gsap.timeline({
      scrollTrigger: { trigger: section, start: 'top 70%', end: 'bottom 55%', scrub: 0.6 },
    });

    cards.forEach((card, i) => {
      timeline.to(card, { opacity: 1, duration: 0.5 }, i);
      const nextCard = cards[i + 1];
      if (nextCard) {
        timeline.to(
          particle,
          {
            opacity: 1,
            left: () => nextCard.offsetLeft + nextCard.offsetWidth / 2,
            top: () => nextCard.offsetTop + nextCard.offsetHeight / 2,
            duration: 0.4,
          },
          i + 0.5,
        );
      }
    });

    return () => {
      timeline.scrollTrigger?.kill();
      timeline.kill();
    };
  }, [reducedMotion]);

  return (
    <div ref={sectionRef} className="mx-auto w-full max-w-4xl">
      <h3 className="text-center font-heading text-2xl font-semibold uppercase tracking-tight text-fg sm:text-3xl">
        Developer mindset
      </h3>

      <div className="relative mt-12">
        <div className="absolute left-6 top-0 h-full w-px bg-border sm:left-0 sm:top-1/2 sm:h-px sm:w-full" />
        <div
          ref={particleRef}
          aria-hidden="true"
          className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_12px_rgb(var(--accent)/0.8)]"
        />

        <div className="flex flex-col gap-8 sm:flex-row sm:justify-between">
          {MINDSET_STAGES.map((stage, i) => (
            <div
              key={stage}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className="relative z-10 rounded-2xl border border-accent/20 bg-bg-surface/50 px-6 py-5 text-center backdrop-blur"
            >
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">{stage}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
