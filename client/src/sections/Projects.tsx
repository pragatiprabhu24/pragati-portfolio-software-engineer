import { useCallback } from 'react';
import { useLocation, useMatch, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useProjects } from '@/api/projects';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { ProjectsBackground } from '@/components/project-build/ProjectsBackground';
import { ProjectsIntro } from '@/components/project-build/ProjectsIntro';
import { ProjectsOutro } from '@/components/project-build/ProjectsOutro';
import { ProjectCard } from '@/components/project-build/ProjectCard';
import { ProjectCaseStudy } from '@/components/project-build/ProjectCaseStudy';
import { Container } from '@/components/Container';
import type { Project } from '@/types';

interface OverlayState {
  fromGrid?: boolean;
}

// All projects in a bento grid; clicking one morphs its card into a
// full-screen case study. The open project lives in the URL
// (/projects/:slug, which also renders Home), so case studies are shareable
// and the browser Back button closes them.
export function Projects() {
  const { data: projects = [] } = useProjects();
  const reducedMotion = useReducedMotion();
  const navigate = useNavigate();
  const location = useLocation();
  const match = useMatch('/projects/:slug');

  const openIndex = match ? projects.findIndex((p) => p.slug === match.params.slug) : -1;
  const openProject = openIndex >= 0 ? projects[openIndex] : undefined;
  const nextProject = openIndex >= 0 && projects.length > 1 ? (projects[(openIndex + 1) % projects.length] ?? null) : null;
  const cameFromGrid = Boolean((location.state as OverlayState | null)?.fromGrid);

  const handleOpen = useCallback(
    (project: Project) => {
      // Drop any #hash from the current entry first, so returning to it via
      // Back doesn't re-trigger Home's hash-scroll and jump the page.
      if (location.hash) navigate({ pathname: location.pathname, search: location.search }, { replace: true });
      navigate(`/projects/${project.slug}`, { state: { fromGrid: true } satisfies OverlayState });
    },
    [location.hash, location.pathname, location.search, navigate],
  );

  const handleClose = useCallback(() => {
    if (cameFromGrid) navigate(-1);
    else navigate('/#projects', { replace: true });
  }, [cameFromGrid, navigate]);

  const handleNext = useCallback(
    (project: Project) => navigate(`/projects/${project.slug}`, { replace: true, state: location.state }),
    [location.state, navigate],
  );

  if (projects.length === 0) return null;

  return (
    <section id="projects" className="relative overflow-hidden py-32">
      <ProjectsBackground />

      <div className="mb-16">
        <ProjectsIntro />
      </div>

      <Container>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {projects.map((project, i) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={i}
              featured={i === 0 && projects.length > 1}
              reducedMotion={reducedMotion}
              onOpen={handleOpen}
            />
          ))}
        </div>
      </Container>

      <div className="mt-32">
        <ProjectsOutro />
      </div>

      <AnimatePresence>
        {openProject && (
          <ProjectCaseStudy
            key="case-study"
            project={openProject}
            index={openIndex}
            total={projects.length}
            nextProject={nextProject}
            reducedMotion={reducedMotion}
            onClose={handleClose}
            onNext={handleNext}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
