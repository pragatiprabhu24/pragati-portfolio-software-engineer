import { motion } from 'framer-motion';
import { formatEducationRange, getEducationIcon } from './educationLayout';
import type { Education } from '@/types';

interface EducationCardProps {
  entry: Education;
  index: number;
  side: 'left' | 'right';
  reducedMotion: boolean;
}

export function EducationCard({ entry, index, side, reducedMotion }: EducationCardProps) {
  const Icon = getEducationIcon(entry);
  const range = formatEducationRange(entry.startDate, entry.endDate);
  const year = entry.startDate || entry.endDate || '';
  const offsetX = side === 'left' ? -80 : 80;

  return (
    <motion.div
      initial={reducedMotion ? undefined : { opacity: 0, x: offsetX, scale: 0.95, filter: 'blur(8px)' }}
      whileInView={reducedMotion ? undefined : { opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ type: 'spring', stiffness: 90, damping: 18, delay: 0.1 }}
      whileHover={{ y: -4 }}
      className="group relative overflow-hidden rounded-2xl border border-accent/15 bg-bg-surface/60 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.4)] backdrop-blur-md transition-colors duration-300 hover:border-accent/40 hover:shadow-[0_20px_60px_rgb(var(--accent)/0.15)]"
    >
      <span className="absolute right-4 top-4 font-mono text-[0.6rem] text-fg-muted/30">
        EDU_LOG_{String(index + 1).padStart(2, '0')}
      </span>

      <div className="flex items-start gap-3">
        <motion.span
          whileHover={{ rotate: 8 }}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-accent/25 bg-accent/5 text-accent"
        >
          <Icon size={18} aria-hidden="true" />
        </motion.span>
        <div className="min-w-0">
          {year && (
            <p className="font-mono text-xs uppercase tracking-[0.15em] text-accent/70 transition-colors group-hover:text-accent">
              {year}
            </p>
          )}
          <p className="mt-0.5 font-heading text-lg font-semibold text-fg sm:text-xl">{entry.degree}</p>
          <p className="mt-1 text-sm text-fg-muted">{entry.institution}</p>
          {range && <p className="mt-1 text-xs text-fg-muted/70">{range}</p>}
        </div>
      </div>

      {entry.description && <p className="mt-4 text-sm leading-relaxed text-fg-muted">{entry.description}</p>}
    </motion.div>
  );
}
