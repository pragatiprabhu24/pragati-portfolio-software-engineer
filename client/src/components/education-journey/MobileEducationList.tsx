import { motion } from 'framer-motion';
import { getEducationIcon } from './educationLayout';
import { EducationCard } from './EducationCard';
import type { Education } from '@/types';

interface MobileEducationListProps {
  education: Education[];
  reducedMotion: boolean;
}

export function MobileEducationList({ education, reducedMotion }: MobileEducationListProps) {
  if (education.length === 0) return null;

  return (
    <div className="relative mx-auto w-full max-w-md px-6 lg:hidden">
      <div aria-hidden="true" className="absolute left-9 top-0 h-full w-px bg-border" />

      <div className="space-y-10">
        {education.map((entry, i) => {
          const Icon = getEducationIcon(entry);
          return (
            <div key={entry.id} className="relative pl-16">
              <motion.span
                initial={reducedMotion ? undefined : { opacity: 0, scale: 0.7 }}
                whileInView={reducedMotion ? undefined : { opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 0.5 }}
                className="absolute left-3 top-1 flex h-10 w-10 items-center justify-center rounded-full border border-accent/40 bg-bg-surface/80 text-accent shadow-[0_0_20px_rgb(var(--accent)/0.2)]"
              >
                <Icon size={16} aria-hidden="true" />
              </motion.span>
              <div className={i % 2 === 0 ? 'mr-3' : 'ml-3'}>
                <EducationCard entry={entry} index={i} side={i % 2 === 0 ? 'left' : 'right'} reducedMotion={reducedMotion} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
