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
      data-cursor="hover"
    >
      {/* Non-heading/paragraph elements: heading/paragraph semantics inside a
          <button> would be lost to assistive technology anyway, so span/div
          keep the same visual styling without the misleading semantics. */}
      <span className="mb-2 block text-xs uppercase tracking-[0.2em] text-fg-muted">{project.category}</span>
      <span className="block font-heading text-2xl font-semibold text-fg">{project.name}</span>
      <span className="mt-3 block text-sm text-fg-muted">{project.description}</span>
      <div className="mt-6 flex flex-wrap gap-2">
        {project.technologies.map((tech) => (
          <Badge key={tech}>{tech}</Badge>
        ))}
      </div>
    </motion.button>
  );
}
