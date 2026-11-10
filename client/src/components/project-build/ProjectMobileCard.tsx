import { useState } from 'react';
import { motion } from 'framer-motion';
import { BrowserPreview } from './BrowserPreview';
import { ProjectInfoPanel } from './ProjectInfoPanel';
import { BuildModeToggle } from './BuildModeToggle';
import type { Project } from '@/types';

interface ProjectMobileCardProps {
  project: Project;
  index: number;
  total: number;
}

export function ProjectMobileCard({ project, index, total }: ProjectMobileCardProps) {
  const [buildMode, setBuildMode] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto flex w-full max-w-lg flex-col gap-6 px-6"
    >
      <BrowserPreview project={project} buildMode={buildMode} />
      <BuildModeToggle active={buildMode} onToggle={() => setBuildMode((v) => !v)} />
      <ProjectInfoPanel project={project} index={index} total={total} />
    </motion.div>
  );
}
