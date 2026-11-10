import { useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useProjects } from '@/api/projects';
import { useProjectScrollJourney } from '@/hooks/useProjectScrollJourney';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useIsCoarsePointer } from '@/hooks/useIsCoarsePointer';
import { ProjectsBackground } from '@/components/project-build/ProjectsBackground';
import { ProjectsIntro } from '@/components/project-build/ProjectsIntro';
import { ProjectSlide } from '@/components/project-build/ProjectSlide';
import { ProjectMobileCard } from '@/components/project-build/ProjectMobileCard';
import { ProjectNavIndicator } from '@/components/project-build/ProjectNavIndicator';
import { ProjectsOutro } from '@/components/project-build/ProjectsOutro';

// Desktop-only check, read once at mount — same one-shot convention used by
// the Experience timeline and About's evolution timeline for layout branching.
function useIsDesktopLayout(): boolean {
  const [isDesktop] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches);
  return isDesktop;
}

export function Projects() {
  const { data: projects = [] } = useProjects();
  const pinRef = useRef<HTMLDivElement>(null);
  const isDesktop = useIsDesktopLayout();
  const reducedMotion = useReducedMotion();
  const isCoarsePointer = useIsCoarsePointer();

  // Pinned scroll-jacking storytelling is a desktop-only, motion-comfortable
  // experience. Mobile, reduced-motion, and touch devices get a simpler
  // stacked-card fallback with the same content and interactions.
  const pinnedJourneyEnabled = isDesktop && !reducedMotion && !isCoarsePointer && projects.length > 1;
  const { activeIndex, direction, scrollToIndex } = useProjectScrollJourney(pinRef, projects.length, pinnedJourneyEnabled);

  if (projects.length === 0) return null;

  const activeProject = projects[activeIndex];

  return (
    <section id="projects" className="relative overflow-hidden py-32">
      <ProjectsBackground />

      <div className="mb-20">
        <ProjectsIntro />
      </div>

      {pinnedJourneyEnabled && activeProject ? (
        <div ref={pinRef} className="relative h-screen w-full overflow-hidden">
          <AnimatePresence custom={direction} initial={false} mode="wait">
            <ProjectSlide
              key={activeProject.id}
              project={activeProject}
              index={activeIndex}
              total={projects.length}
              direction={direction}
            />
          </AnimatePresence>
          <ProjectNavIndicator projects={projects} activeIndex={activeIndex} onSelect={scrollToIndex} />
        </div>
      ) : (
        <div className="flex flex-col gap-24">
          {projects.map((project, i) => (
            <ProjectMobileCard key={project.id} project={project} index={i} total={projects.length} />
          ))}
        </div>
      )}

      <div className="mt-32">
        <ProjectsOutro />
      </div>
    </section>
  );
}
