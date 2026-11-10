import type { Project } from '@/types';

interface ProjectNavIndicatorProps {
  projects: Project[];
  activeIndex: number;
  onSelect: (index: number) => void;
}

export function ProjectNavIndicator({ projects, activeIndex, onSelect }: ProjectNavIndicatorProps) {
  return (
    <div className="pointer-events-auto absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-end gap-3 sm:right-8 lg:flex">
      {projects.map((project, i) => (
        <button
          key={project.id}
          onClick={() => onSelect(i)}
          data-cursor="hover"
          aria-label={`Go to ${project.name}`}
          aria-current={i === activeIndex}
          className="group flex items-center gap-3"
        >
          <span
            className={`font-mono text-[0.65rem] uppercase tracking-[0.15em] transition-opacity ${
              i === activeIndex ? 'text-accent opacity-100' : 'text-fg-muted opacity-0 group-hover:opacity-70'
            }`}
          >
            {project.name}
          </span>
          <span
            className={`block rounded-full transition-all duration-300 ${
              i === activeIndex ? 'h-6 w-1.5 bg-accent' : 'h-1.5 w-1.5 bg-fg-muted/40 group-hover:bg-accent/60'
            }`}
          />
        </button>
      ))}
    </div>
  );
}
