import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { CourseDetails } from './CourseDetails';
import type { Course } from './coursesData';

interface CourseNodeProps {
  course: Course;
  index: number;
  side: 'left' | 'right';
  isExpanded: boolean;
  isMuted: boolean;
  reducedMotion: boolean;
  onToggleExpand: () => void;
  onHoverStart: () => void;
  onHoverEnd: () => void;
  onOpenCertificate: () => void;
}

const STATUS_LABELS: Record<Course['status'], string> = {
  practiced: 'Practiced',
  exploring: 'Exploring',
};

export function CourseNode({
  course,
  index,
  side,
  isExpanded,
  isMuted,
  reducedMotion,
  onToggleExpand,
  onHoverStart,
  onHoverEnd,
  onOpenCertificate,
}: CourseNodeProps) {
  const offsetX = side === 'left' ? -60 : 60;

  return (
    <motion.div
      layout={!reducedMotion}
      initial={reducedMotion ? undefined : { opacity: 0, x: offsetX, scale: 0.95 }}
      whileInView={reducedMotion ? undefined : { opacity: 1, x: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      animate={{ opacity: isMuted ? 0.45 : 1 }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      onHoverStart={onHoverStart}
      onHoverEnd={onHoverEnd}
      className={`overflow-hidden rounded-2xl border bg-bg-surface/60 backdrop-blur-md transition-colors duration-300 ${
        isExpanded ? 'border-accent/50 shadow-[0_20px_50px_rgb(var(--accent)/0.15)]' : 'border-accent/15 hover:border-accent/35'
      }`}
    >
      <button
        type="button"
        onClick={onToggleExpand}
        aria-expanded={isExpanded}
        className="flex w-full items-start gap-4 p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset"
      >
        <span className="font-mono text-xs text-accent/60">{String(index + 1).padStart(2, '0')}</span>
        <div className="min-w-0 flex-1">
          <p className="font-heading text-lg font-semibold text-fg">{course.title}</p>
          <p className="mt-0.5 text-sm text-fg-muted">{course.tagline}</p>
          <span
            className={`mt-2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[0.65rem] uppercase tracking-[0.1em] ${
              course.status === 'practiced' ? 'border-accent/30 bg-accent/5 text-accent' : 'border-border text-fg-muted'
            }`}
          >
            {STATUS_LABELS[course.status]}
          </span>
        </div>
        <motion.span
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.3 }}
          className="mt-1 shrink-0 text-fg-muted"
        >
          <ChevronDown size={16} aria-hidden="true" />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {isExpanded && <CourseDetails course={course} onOpenCertificate={onOpenCertificate} />}
      </AnimatePresence>
    </motion.div>
  );
}
