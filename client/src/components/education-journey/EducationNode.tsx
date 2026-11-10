import { motion } from 'framer-motion';
import { VIEWBOX_WIDTH, type EducationPoint } from './educationLayout';
import type { LucideIcon } from 'lucide-react';

interface EducationNodeProps {
  point: EducationPoint;
  viewBoxHeight: number;
  Icon: LucideIcon;
  index: number;
  reducedMotion: boolean;
}

export function EducationNode({ point, viewBoxHeight, Icon, index, reducedMotion }: EducationNodeProps) {
  return (
    // Centering offset lives on this plain wrapper — Framer Motion's own
    // inline `transform` (from the scale/rotate animation below) would
    // otherwise silently replace a Tailwind translate class on the same
    // element, so the two are kept on separate nodes.
    <div
      style={{ left: `${(point.x / VIEWBOX_WIDTH) * 100}%`, top: `${(point.y / viewBoxHeight) * 100}%` }}
      className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
    >
      <motion.div
        initial={reducedMotion ? undefined : { opacity: 0, scale: 0.7, rotate: -10 }}
        whileInView={reducedMotion ? undefined : { opacity: 1, scale: [0.7, 1.1, 1], rotate: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-accent/40 bg-bg-surface/80 text-accent shadow-[0_0_24px_rgb(var(--accent)/0.25)] backdrop-blur-sm">
          <Icon size={20} aria-hidden="true" />
        </span>
        <span className="sr-only">Milestone {index + 1}</span>
      </motion.div>
    </div>
  );
}
