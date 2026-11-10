import { useState, type MouseEvent } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useIsCoarsePointer } from '@/hooks/useIsCoarsePointer';
import { BuildModePanel } from './BuildModePanel';
import type { Project } from '@/types';

interface BrowserPreviewProps {
  project: Project;
  buildMode: boolean;
}

const CHROME_DOTS = ['bg-[#ff5f57]', 'bg-[#febc2e]', 'bg-[#28c840]'];

export function BrowserPreview({ project, buildMode }: BrowserPreviewProps) {
  const isCoarsePointer = useIsCoarsePointer();
  const [hovering, setHovering] = useState(false);
  const image = project.images[0] ?? null;

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 150, damping: 22 });
  const springY = useSpring(mouseY, { stiffness: 150, damping: 22 });
  const rotateX = useTransform(springY, [-0.5, 0.5], [5, -5]);
  const rotateY = useTransform(springX, [-0.5, 0.5], [-5, 5]);

  function handleMouseMove(event: MouseEvent<HTMLDivElement>) {
    if (isCoarsePointer) return;
    const rect = event.currentTarget.getBoundingClientRect();
    mouseX.set((event.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((event.clientY - rect.top) / rect.height - 0.5);
  }

  function handleMouseLeave() {
    mouseX.set(0);
    mouseY.set(0);
    setHovering(false);
  }

  return (
    <div style={{ perspective: 1400 }} className="w-full">
      <motion.div
        onMouseMove={handleMouseMove}
        onMouseEnter={() => !isCoarsePointer && setHovering(true)}
        onMouseLeave={handleMouseLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        animate={{ scale: hovering ? 1.015 : 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="grain relative overflow-hidden rounded-2xl border border-accent/15 bg-bg-surface/70 shadow-[0_30px_90px_rgba(0,0,0,0.5)] backdrop-blur-md"
      >
        {/* Browser chrome bar. */}
        <div className="flex items-center gap-3 border-b border-border/60 bg-bg-surface/90 px-4 py-3">
          <div className="flex gap-1.5" aria-hidden="true">
            {CHROME_DOTS.map((dot) => (
              <span key={dot} className={`h-2.5 w-2.5 rounded-full ${dot}`} />
            ))}
          </div>
          <div className="ml-2 flex flex-1 items-center gap-2 truncate rounded-md bg-bg px-3 py-1 font-mono text-xs text-fg-muted">
            <span className="text-accent">https://</span>
            <span className="truncate">{project.slug}.dev</span>
          </div>
        </div>

        <div className="relative aspect-[16/10] w-full overflow-hidden">
          <AnimatePresence mode="wait">
            {buildMode ? (
              <motion.div
                key="build"
                initial={{ opacity: 0, filter: 'blur(6px)' }}
                animate={{ opacity: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, filter: 'blur(6px)' }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0"
              >
                <BuildModePanel project={project} />
              </motion.div>
            ) : (
              <motion.div
                key="product"
                initial={{ opacity: 0, scale: 1.04, filter: 'blur(6px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, filter: 'blur(6px)' }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0"
              >
                {image ? (
                  <img src={image} alt={project.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-br from-bg-surface via-bg to-bg-surface">
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 opacity-[0.05]"
                      style={{
                        backgroundImage:
                          'linear-gradient(rgb(var(--fg)) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--fg)) 1px, transparent 1px)',
                        backgroundSize: '28px 28px',
                      }}
                    />
                    <span className="relative px-8 text-center font-heading text-2xl font-semibold tracking-tight text-fg/15 sm:text-4xl">
                      {project.name}
                    </span>
                    <span className="absolute bottom-5 right-6 rounded-full border border-accent/20 bg-accent/5 px-3 py-1 text-[0.65rem] uppercase tracking-[0.15em] text-accent">
                      {project.category}
                    </span>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
