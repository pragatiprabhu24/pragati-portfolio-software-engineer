import { AnimatePresence, motion } from 'framer-motion';
import { Badge } from './Badge';
import type { Experience } from '@/types';

interface ExperienceItemProps {
  experience: Experience;
  expanded: boolean;
  onToggle: () => void;
}

function formatRange(start: string, end: string | null): string {
  return `${start} — ${end ?? 'Present'}`;
}

export function ExperienceItem({ experience, expanded, onToggle }: ExperienceItemProps) {
  return (
    <div className="border-b border-border py-8">
      <button onClick={onToggle} className="flex w-full items-start justify-between gap-6 text-left">
        <div>
          <h3 className="font-heading text-xl font-semibold text-fg">{experience.position}</h3>
          <p className="mt-1 text-fg-muted">{experience.company}</p>
        </div>
        <span className="whitespace-nowrap text-sm text-fg-muted">
          {formatRange(experience.startDate, experience.endDate)}
        </span>
      </button>
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <p className="mt-4 text-fg-muted">{experience.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {experience.technologies.map((tech) => (
                <Badge key={tech} variant="outline">
                  {tech}
                </Badge>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
