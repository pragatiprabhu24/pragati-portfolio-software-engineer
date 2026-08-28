import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Github, ExternalLink } from 'lucide-react';
import { Container } from '@/components/Container';
import { Badge } from '@/components/Badge';
import { Reveal } from '@/components/Reveal';
import { useProject } from '@/api/projects';
import { asArray } from '@/api/utils';

export function ProjectDetail() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { data: project, isLoading, isError } = useProject(slug);

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-fg-muted">Loading…</p>
      </main>
    );
  }

  if (isError || !project) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="font-heading text-2xl text-fg">Project not found.</p>
        <Link to="/#projects" className="text-accent hover:underline">
          Back to projects
        </Link>
      </main>
    );
  }

  return (
    <main className="py-32">
      <Container size="prose">
        <Reveal>
          <Link to="/#projects" className="flex items-center gap-2 text-sm text-fg-muted hover:text-fg">
            <ArrowLeft size={16} /> Back to projects
          </Link>
        </Reveal>
        <Reveal y={24} className="mt-8">
          <p className="text-xs uppercase tracking-[0.2em] text-fg-muted">{project.category}</p>
          <h1 className="mt-2 font-heading text-4xl font-semibold text-fg md:text-5xl">{project.name}</h1>
          <p className="mt-6 text-lg leading-relaxed text-fg-muted">{project.detailedDescription}</p>
        </Reveal>
        <Reveal className="mt-10">
          <div className="flex flex-wrap gap-2">
            {asArray<string>(project.technologies).map((tech) => (
              <Badge key={tech} variant="outline">
                {tech}
              </Badge>
            ))}
          </div>
        </Reveal>
        {(project.githubUrl || project.liveUrl) && (
          <Reveal className="mt-10 flex gap-4">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm text-fg hover:border-accent"
              >
                <Github size={16} /> Source
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm text-fg hover:border-accent"
              >
                <ExternalLink size={16} /> Live
              </a>
            )}
          </Reveal>
        )}
      </Container>
    </main>
  );
}
