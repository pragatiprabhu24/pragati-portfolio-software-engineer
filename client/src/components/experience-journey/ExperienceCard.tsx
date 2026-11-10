import { Briefcase, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { TechBadge } from './TechBadge';
import type { Experience } from '@/types';

interface ExperienceCardProps {
  experience: Experience;
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatYearMonth(value: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return value;
  const monthIndex = Number(match[2]) - 1;
  return `${MONTH_NAMES[monthIndex] ?? ''} ${match[1]}`;
}

function formatPeriod(startDate: string, endDate: string | null): string {
  return `${formatYearMonth(startDate)} — ${endDate ? formatYearMonth(endDate) : 'Present'}`;
}

export function ExperienceCard({ experience }: ExperienceCardProps) {
  const isCurrent = experience.endDate === null;

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className={`group relative overflow-hidden rounded-2xl border p-6 backdrop-blur-md transition-[border-color,box-shadow] duration-300 ${
        isCurrent
          ? 'border-accent/50 bg-bg-surface/60 shadow-[0_20px_60px_rgb(var(--accent)/0.18)] hover:border-accent/70 hover:shadow-[0_20px_70px_rgb(var(--accent)/0.28)]'
          : 'border-accent/15 bg-bg-surface/50 shadow-[0_20px_50px_rgba(0,0,0,0.4)] hover:border-accent/40 hover:shadow-[0_20px_60px_rgb(var(--accent)/0.12)]'
      }`}
    >
      {isCurrent && (
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-accent to-transparent" />
      )}

      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-accent/20 bg-accent/5 text-accent">
            <Briefcase size={16} />
          </span>
          <div className="min-w-0">
            <p className="font-heading text-lg font-semibold text-fg sm:text-xl">{experience.position}</p>
            <p className="mt-0.5 font-mono text-sm text-accent">{experience.company}</p>
          </div>
        </div>

        {isCurrent && (
          <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-2.5 py-1 text-[0.65rem] font-medium uppercase tracking-[0.1em] text-accent">
            <span className="relative flex h-1.5 w-1.5">
              <motion.span
                className="absolute inline-flex h-full w-full rounded-full bg-accent"
                animate={{ scale: [1, 2.4], opacity: [0.7, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
              />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
            </span>
            Current
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs uppercase tracking-[0.1em] text-fg-muted">
        <span className={isCurrent ? 'text-accent' : undefined}>{formatPeriod(experience.startDate, experience.endDate)}</span>
        {experience.location && (
          <>
            <span className="text-fg-muted/40">•</span>
            <span>{experience.location}</span>
          </>
        )}
      </div>

      <p className="mt-4 text-sm leading-relaxed text-fg-muted">{experience.description}</p>

      {experience.highlights.length > 0 && (
        <ul className="mt-4 space-y-2">
          {experience.highlights.map((highlight, i) =>
            i === 0 ? (
              <li
                key={highlight}
                className="flex items-start gap-2 rounded-lg border border-accent/20 bg-accent/[0.06] px-3 py-2 text-sm font-medium text-accent"
              >
                <Star size={14} className="mt-0.5 shrink-0 fill-accent text-accent" />
                {highlight}
              </li>
            ) : (
              <li key={highlight} className="flex gap-2 pl-1 text-sm text-fg-muted">
                <span className="text-accent/60">•</span>
                {highlight}
              </li>
            ),
          )}
        </ul>
      )}

      {experience.technologies.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {experience.technologies.map((tech) => (
            <span key={tech} className="transition-opacity duration-200 group-hover:opacity-100">
              <TechBadge label={tech} />
            </span>
          ))}
        </div>
      )}
    </motion.div>
  );
}
