import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Github } from 'lucide-react';
import { useMagnetic } from '@/animations/useMagnetic';
import { TechBadge } from '@/components/experience-journey/TechBadge';
import type { Project } from '@/types';

interface ProjectInfoPanelProps {
  project: Project;
  index: number;
  total: number;
}

export function ProjectInfoPanel({ project, index, total }: ProjectInfoPanelProps) {
  const navigate = useNavigate();
  const [detailOpen, setDetailOpen] = useState(false);
  const caseStudyRef = useMagnetic<HTMLButtonElement>(18);
  const githubRef = useMagnetic<HTMLAnchorElement>(18);
  const liveRef = useMagnetic<HTMLAnchorElement>(18);

  return (
    <div className="flex w-full flex-col">
      <span className="font-mono text-xs text-accent/70">
        {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
      </span>

      <span className="mt-4 w-fit rounded-full border border-accent/25 bg-accent/5 px-3 py-1 text-[0.65rem] uppercase tracking-[0.2em] text-accent">
        {project.category}
      </span>

      <h3 className="mt-5 font-heading text-3xl font-bold tracking-tight text-fg sm:text-4xl">{project.name}</h3>

      <p className="mt-4 text-base leading-relaxed text-fg-muted">{project.description}</p>

      {project.detailedDescription && project.detailedDescription !== project.description && (
        <div
          role="button"
          tabIndex={0}
          onClick={() => setDetailOpen((v) => !v)}
          onKeyDown={(e) => e.key === 'Enter' && setDetailOpen((v) => !v)}
          className="mt-3 cursor-pointer text-sm font-medium text-accent/80 transition-colors hover:text-accent"
        >
          {detailOpen ? 'Show less −' : 'Read the full story +'}
        </div>
      )}

      <motion.div
        initial={false}
        animate={{ height: detailOpen ? 'auto' : 0, opacity: detailOpen ? 1 : 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="overflow-hidden"
      >
        <p className="mt-3 border-l-2 border-accent/20 pl-4 text-sm leading-relaxed text-fg-muted">
          {project.detailedDescription}
        </p>
      </motion.div>

      {project.technologies.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2">
          {project.technologies.map((tech) => (
            <TechBadge key={tech} label={tech} />
          ))}
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <button
          ref={caseStudyRef}
          onClick={() => navigate(`/projects/${project.slug}`)}
          data-cursor="hover"
          className="group flex items-center gap-2 rounded-full border border-accent bg-accent/10 px-6 py-3 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-bg"
        >
          View Case Study
          <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </button>

        {project.githubUrl && (
          <a
            ref={githubRef}
            href={project.githubUrl}
            target="_blank"
            rel="noreferrer"
            data-cursor="hover"
            className="flex items-center gap-2 rounded-full border border-border px-5 py-3 text-sm font-medium text-fg-muted transition-colors hover:border-accent/40 hover:text-fg"
          >
            <Github size={16} />
            Code
          </a>
        )}

        {project.liveUrl && (
          <a
            ref={liveRef}
            href={project.liveUrl}
            target="_blank"
            rel="noreferrer"
            data-cursor="hover"
            className="flex items-center gap-2 rounded-full border border-border px-5 py-3 text-sm font-medium text-fg-muted transition-colors hover:border-accent/40 hover:text-fg"
          >
            Live
            <ArrowUpRight size={14} />
          </a>
        )}
      </div>
    </div>
  );
}
