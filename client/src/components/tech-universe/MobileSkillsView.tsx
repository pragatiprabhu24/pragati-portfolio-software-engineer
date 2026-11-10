import { motion } from 'framer-motion';
import { SkillTag } from '@/components/SkillTag';
import { UniverseCore } from './UniverseCore';
import { buildOrbitRings } from './techUniverseLayout';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { Skill } from '@/types';

interface MobileSkillsViewProps {
  skills: Skill[];
  handle: string;
  title: string;
}

export function MobileSkillsView({ skills, handle, title }: MobileSkillsViewProps) {
  const reducedMotion = useReducedMotion();
  const groups = buildOrbitRings(skills);

  return (
    <div className="flex flex-col items-center gap-12 lg:hidden">
      <UniverseCore handle={handle} title={title} reducedMotion={reducedMotion} />

      <div className="w-full max-w-md space-y-8">
        {groups.map((group, i) => (
          <motion.div
            key={group.category}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, delay: i * 0.1 }}
          >
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-accent/80">{group.label}</p>
            <div className="flex flex-wrap gap-2">
              {group.skills.map((skill) => (
                <SkillTag key={skill.id} skill={skill} />
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
