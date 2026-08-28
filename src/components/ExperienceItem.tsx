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
  const contentId = `experience-content-${experience.id}`;

  return (
    <div className="border-b border-border py-8">
      <button
        onClick={onToggle}
        className="flex w-full items-start justify-between gap-6 text-left"
        aria-expanded={expanded}
        aria-controls={contentId}
      >
        <div>
          {/* Non-heading/paragraph elements: heading/paragraph semantics inside a
              <button> would be lost to assistive technology anyway, so span/div
              keep the same visual styling without the misleading semantics. */}
          <span className="block font-heading text-xl font-semibold text-fg">{experience.position}</span>
          <span className="mt-1 block text-fg-muted">{experience.company}</span>
        </div>
        <span className="whitespace-nowrap text-sm text-fg-muted">
          {formatRange(experience.startDate, experience.endDate)}
        </span>
      </button>
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            id={contentId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <p className="mt-4 text-fg-muted">{experience.description}</p>
            {experience.highlights.length > 0 && (
              <ul className="mt-4 list-disc space-y-1.5 pl-5 text-fg-muted">
                {experience.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            )}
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
