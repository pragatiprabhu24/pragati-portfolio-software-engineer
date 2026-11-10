import { useEffect, useState } from 'react';
import { buildProjectCommands } from './projectBuildCommands';
import type { Project } from '@/types';

interface BuildModePanelProps {
  project: Project;
}

const LINE_DELAY_MS = 420;

export function BuildModePanel({ project }: BuildModePanelProps) {
  const commands = buildProjectCommands(project);
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    setVisibleCount(0);
    const timers = commands.map((_, i) => setTimeout(() => setVisibleCount(i + 1), i * LINE_DELAY_MS));
    return () => timers.forEach(clearTimeout);
    // Re-run when the project changes so the sequence restarts per slide.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project.id]);

  return (
    <div className="flex h-full w-full flex-col justify-center bg-[#05070D] px-6 py-6 font-mono text-sm sm:px-10">
      {commands.slice(0, visibleCount).map((line, i) => (
        <p
          key={i}
          className={line.startsWith('✓') ? 'text-accent' : line.startsWith('$') ? 'text-fg' : 'text-fg-muted'}
        >
          {line}
        </p>
      ))}
      {visibleCount < commands.length && <span className="mt-1 h-4 w-2 animate-pulse bg-accent/70" />}
    </div>
  );
}
