import { useNavigate } from 'react-router-dom';
import { Container } from '@/components/Container';
import { SectionHeading } from '@/components/SectionHeading';
import { Reveal } from '@/components/Reveal';
import { ProjectCard } from '@/components/ProjectCard';
import { useProjects } from '@/api/projects';

export function Projects() {
  const navigate = useNavigate();
  const { data: projects = [] } = useProjects();

  return (
    <section id="projects" className="py-32">
      <Container>
        <Reveal>
          <SectionHeading eyebrow="Projects" title="Selected work." />
        </Reveal>
        <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-2">
          {projects.map((project) => (
            <Reveal key={project.id}>
              <ProjectCard
                project={project}
                onClick={() => navigate(`/projects/${project.slug}`)}
              />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
