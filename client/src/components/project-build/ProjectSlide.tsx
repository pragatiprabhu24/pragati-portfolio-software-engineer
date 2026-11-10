import { useState } from 'react';
import { motion } from 'framer-motion';
import { BrowserPreview } from './BrowserPreview';
import { ProjectInfoPanel } from './ProjectInfoPanel';
import { BuildModeToggle } from './BuildModeToggle';
import type { Project } from '@/types';

interface ProjectSlideProps {
  project: Project;
  index: number;
  total: number;
  direction: 1 | -1;
}

const VARIANTS = {
  enter: (direction: 1 | -1) => ({ opacity: 0, x: direction * 60, scale: 0.96, filter: 'blur(10px)' }),
  center: { opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' },
  exit: (direction: 1 | -1) => ({ opacity: 0, x: direction * -60, scale: 0.96, filter: 'blur(10px)' }),
};

export function ProjectSlide({ project, index, total, direction }: ProjectSlideProps) {
  const [buildMode, setBuildMode] = useState(false);

  return (
    <motion.div
      custom={direction}
      variants={VARIANTS}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="absolute inset-0 flex items-center"
    >
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-6 md:px-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:pr-24">
        <div className="order-2 lg:order-1">
          <BrowserPreview project={project} buildMode={buildMode} />
          <div className="mt-4">
            <BuildModeToggle active={buildMode} onToggle={() => setBuildMode((v) => !v)} />
          </div>
        </div>
        <div className="order-1 lg:order-2">
          <ProjectInfoPanel project={project} index={index} total={total} />
        </div>
      </div>
    </motion.div>
  );
}
