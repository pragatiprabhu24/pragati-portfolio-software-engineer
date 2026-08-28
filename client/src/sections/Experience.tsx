import { useState, useRef, useEffect } from 'react';
import { Container } from '@/components/Container';
import { SectionHeading } from '@/components/SectionHeading';
import { Reveal } from '@/components/Reveal';
import { ExperienceItem } from '@/components/ExperienceItem';
import { useExperiences } from '@/api/experiences';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap, registerGsap } from '@/animations/gsap';

export function Experience() {
  const { data: experiences = [] } = useExperiences();
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());
  const lineRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  function toggle(id: number) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  useEffect(() => {
    const line = lineRef.current;
    const track = trackRef.current;
    if (!line || !track || reducedMotion) return;

    registerGsap();
    const animation = gsap.fromTo(
      line,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: track, start: 'top 70%', end: 'bottom 70%', scrub: true },
      },
    );

    return () => {
      animation.scrollTrigger?.kill();
      animation.kill();
    };
  }, [reducedMotion, experiences.length]);

  return (
    <section id="experience" className="py-32">
      <Container>
        <Reveal>
          <SectionHeading eyebrow="Experience" title="Where I've built things." />
        </Reveal>
        <div ref={trackRef} className="relative mt-16">
          <div className="absolute left-0 top-0 h-full w-px bg-border" aria-hidden="true">
            <div ref={lineRef} className="h-full w-full origin-top bg-accent" style={{ transform: 'scaleY(0)' }} />
          </div>
          <div className="pl-8">
            {experiences.map((experience) => (
              <ExperienceItem
                key={experience.id}
                experience={experience}
                expanded={expandedIds.has(experience.id)}
                onToggle={() => toggle(experience.id)}
              />
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
