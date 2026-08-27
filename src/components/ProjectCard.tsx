import { motion } from 'framer-motion';
import { Badge } from './Badge';
import type { Project } from '@/types';

interface ProjectCardProps {
  project: Project;
  onClick?: () => void;
}

export function ProjectCard({ project, onClick }: ProjectCardProps) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      className="grain block w-full rounded-2xl border border-border bg-bg-surface p-8 text-left"
    >
      <p className="mb-2 text-xs uppercase tracking-[0.2em] text-fg-muted">{project.category}</p>
      <h3 className="font-heading text-2xl font-semibold text-fg">{project.name}</h3>
      <p className="mt-3 text-sm text-fg-muted">{project.description}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {project.technologies.map((tech) => (
          <Badge key={tech}>{tech}</Badge>
        ))}
      </div>
    </motion.button>
  );
}
