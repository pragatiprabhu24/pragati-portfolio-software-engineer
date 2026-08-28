import { Link } from 'react-router-dom';
import { Container } from '@/components/Container';
import { SectionHeading } from '@/components/SectionHeading';
import { Reveal } from '@/components/Reveal';
import { ProjectCard } from '@/components/ProjectCard';
import { useProjects } from '@/api/projects';

export function Projects() {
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
              <Link to={`/projects/${project.slug}`} className="block" data-cursor="hover">
                <ProjectCard project={project} />
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
