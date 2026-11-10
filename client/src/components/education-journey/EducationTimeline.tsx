import { useMemo, useRef } from 'react';
import { useScroll, useSpring } from 'framer-motion';
import { TimelinePath } from './TimelinePath';
import { JourneyIndicator } from './JourneyIndicator';
import { EducationNode } from './EducationNode';
import { EducationCard } from './EducationCard';
import { EducationProgress } from './EducationProgress';
import { buildPathGeometry, getEducationIcon } from './educationLayout';
import type { Education } from '@/types';

interface EducationTimelineProps {
  education: Education[];
  reducedMotion: boolean;
}

export function EducationTimeline({ education, reducedMotion }: EducationTimelineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const geometry = useMemo(() => buildPathGeometry(education.length), [education.length]);

  // Scroll progress across this section only, smoothed with a spring so the
  // path draw and the traveling node ease rather than tracking raw scroll
  // 1:1 — this stays a MotionValue end to end, never touching React state.
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start 0.85', 'end 0.4'] });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 90, damping: 26, restDelta: 0.001 });

  if (education.length === 0) return null;

  return (
    <div className="hidden lg:block">
      <div className="sticky top-24 z-20 mb-10 flex justify-center">
        <EducationProgress education={education} progress={smoothProgress} />
      </div>

      <div ref={containerRef} className="relative mx-auto w-full max-w-4xl" style={{ height: geometry.viewBoxHeight }}>
        <TimelinePath geometry={geometry} progress={smoothProgress} reducedMotion={reducedMotion} />
        <JourneyIndicator geometry={geometry} progress={smoothProgress} reducedMotion={reducedMotion} />

        {education.map((entry, i) => {
          const point = geometry.points[i];
          if (!point) return null;
          const side = i % 2 === 0 ? 'left' : 'right';
          return (
            <div key={entry.id}>
              <EducationNode
                point={point}
                viewBoxHeight={geometry.viewBoxHeight}
                Icon={getEducationIcon(entry)}
                index={i}
                reducedMotion={reducedMotion}
              />
              <div
                className={`absolute w-[42%] ${side === 'left' ? 'left-0' : 'right-0'}`}
                style={{ top: `${(point.y / geometry.viewBoxHeight) * 100}%`, transform: 'translateY(-50%)' }}
              >
                <EducationCard entry={entry} index={i} side={side} reducedMotion={reducedMotion} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
