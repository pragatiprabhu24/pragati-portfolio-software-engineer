import { useState } from 'react';
import { ConnectionLine } from './ConnectionLine';
import { LearningColumn } from './LearningColumn';
import { COURSES } from './coursesData';

interface LearningJourneyProps {
  reducedMotion: boolean;
}

export function LearningJourney({ reducedMotion }: LearningJourneyProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const frontend = COURSES.filter((c) => c.category === 'frontend');
  const backend = COURSES.filter((c) => c.category === 'backend');

  function handleToggleExpand(id: string) {
    setExpandedId((prev) => (prev === id ? null : id));
  }

  return (
    <div className="mx-auto max-w-5xl px-6">
      <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-0">
        <LearningColumn
          title="Frontend Journey"
          courses={frontend}
          side="left"
          expandedId={expandedId}
          hoveredId={hoveredId}
          reducedMotion={reducedMotion}
          onToggleExpand={handleToggleExpand}
          onHoverStart={setHoveredId}
          onHoverEnd={() => setHoveredId(null)}
        />

        <ConnectionLine reducedMotion={reducedMotion} />

        <LearningColumn
          title="Backend Journey"
          courses={backend}
          side="right"
          expandedId={expandedId}
          hoveredId={hoveredId}
          reducedMotion={reducedMotion}
          onToggleExpand={handleToggleExpand}
          onHoverStart={setHoveredId}
          onHoverEnd={() => setHoveredId(null)}
        />
      </div>
    </div>
  );
}
