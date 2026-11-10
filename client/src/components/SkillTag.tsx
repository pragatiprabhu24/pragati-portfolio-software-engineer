import { getSkillIcon, LEVEL_LABELS } from '@/components/tech-universe/skillIcon';
import type { Skill } from '@/types';

interface SkillTagProps {
  skill: Skill;
}

export function SkillTag({ skill }: SkillTagProps) {
  const { Icon, color } = getSkillIcon(skill);
  return (
    <div className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm text-fg-muted transition-colors hover:border-accent hover:text-fg">
      <Icon size={16} color={color} aria-hidden="true" />
      <span>{skill.name}</span>
      <span className="text-xs text-fg-muted/60">{LEVEL_LABELS[skill.level]}</span>
    </div>
  );
}
