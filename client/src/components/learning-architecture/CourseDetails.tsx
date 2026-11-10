import { motion } from 'framer-motion';
import { Award, Check } from 'lucide-react';
import { TechBadge } from '@/components/experience-journey/TechBadge';
import type { Course } from './coursesData';

interface CourseDetailsProps {
  course: Course;
  onOpenCertificate: () => void;
}

export function CourseDetails({ course, onOpenCertificate }: CourseDetailsProps) {
  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="border-t border-border/60 px-5 pb-5 pt-4">
        <p className="text-sm leading-relaxed text-fg-muted">{course.description}</p>

        <p className="mt-4 text-[0.65rem] uppercase tracking-[0.15em] text-fg-muted/70">Skills</p>
        <ul className="mt-2 space-y-1.5">
          {course.skills.map((skill) => (
            <li key={skill} className="flex items-start gap-2 text-sm text-fg-muted">
              <Check size={14} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
              {skill}
            </li>
          ))}
        </ul>

        <p className="mt-4 text-[0.65rem] uppercase tracking-[0.15em] text-fg-muted/70">Technologies</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {course.technologies.map((tech) => (
            <TechBadge key={tech} label={tech} />
          ))}
        </div>

        {course.year && <p className="mt-4 font-mono text-xs text-fg-muted/70">{course.year}</p>}

        {course.certificateUrl && (
          <button
            type="button"
            onClick={onOpenCertificate}
            data-cursor="hover"
            className="mt-5 flex items-center gap-2 rounded-full border border-accent bg-accent/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-accent transition-colors hover:bg-accent hover:text-bg"
          >
            <Award size={14} aria-hidden="true" />
            View Certificate
          </button>
        )}
      </div>
    </motion.div>
  );
}
