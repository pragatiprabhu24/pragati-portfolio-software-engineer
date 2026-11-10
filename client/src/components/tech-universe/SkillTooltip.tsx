import { motion } from 'framer-motion';
import { LEVEL_LABELS, LEVEL_SEGMENTS } from './skillIcon';
import type { Skill } from '@/types';

interface SkillTooltipProps {
  skill: Skill;
  point: { x: number; y: number };
}

export function SkillTooltip({ skill, point }: SkillTooltipProps) {
  const litSegments = LEVEL_SEGMENTS[skill.level];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 10 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      style={{ left: point.x, top: point.y - 18 }}
      className="pointer-events-none absolute z-30 w-44 -translate-x-1/2 -translate-y-full rounded-xl border border-accent/25 bg-bg-surface/95 p-3 text-left shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-md"
    >
      <p className="font-heading text-sm font-semibold text-fg">{skill.name}</p>
      <p className="mt-0.5 text-[0.65rem] uppercase tracking-[0.15em] text-accent/80">{skill.category}</p>

      <div className="mt-2 flex items-center gap-2">
        <div className="flex gap-1" aria-hidden="true">
          {[1, 2, 3].map((segment) => (
            <span
              key={segment}
              className={`h-1.5 w-5 rounded-full ${segment <= litSegments ? 'bg-accent' : 'bg-fg-muted/20'}`}
            />
          ))}
        </div>
        <span className="text-[0.65rem] text-fg-muted">{LEVEL_LABELS[skill.level]}</span>
      </div>
      <p className="mt-1.5 text-[0.6rem] italic text-fg-muted/60">Self-assessed</p>
    </motion.div>
  );
}
