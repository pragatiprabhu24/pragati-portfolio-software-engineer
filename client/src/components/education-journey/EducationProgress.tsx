import { useState } from 'react';
import { useMotionValueEvent, type MotionValue } from 'framer-motion';
import type { Education } from '@/types';

interface EducationProgressProps {
  education: Education[];
  progress: MotionValue<number>;
}

export function EducationProgress({ education, progress }: EducationProgressProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  // Only commits a state update when the discrete active milestone actually
  // changes, not on every scroll frame — progress itself stays a MotionValue.
  useMotionValueEvent(progress, 'change', (value) => {
    const idx = Math.min(education.length - 1, Math.max(0, Math.round(value * (education.length - 1))));
    setActiveIndex((prev) => (prev === idx ? prev : idx));
  });

  if (education.length <= 1) return null;

  return (
    <div className="sticky top-24 z-20 mx-auto w-fit rounded-full border border-border bg-bg-surface/80 px-5 py-3 shadow-lg backdrop-blur-sm">
      <p className="mb-2 text-center font-mono text-[0.6rem] uppercase tracking-[0.2em] text-fg-muted">
        Education Journey
      </p>
      <div className="flex items-center gap-2">
        {education.map((entry, i) => (
          <div key={entry.id} className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full transition-all duration-300 ${
                i === activeIndex ? 'scale-125 bg-accent shadow-[0_0_8px_rgb(var(--accent)/0.8)]' : 'bg-fg-muted/30'
              }`}
              aria-current={i === activeIndex}
            />
            {i < education.length - 1 && <span className="h-px w-4 bg-fg-muted/20" aria-hidden="true" />}
          </div>
        ))}
      </div>
    </div>
  );
}
