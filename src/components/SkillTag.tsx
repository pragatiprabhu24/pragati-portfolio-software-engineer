import { Code, Server, Database, Wrench, Sparkles, type LucideIcon } from 'lucide-react';
import type { Skill } from '@/types';

const ICON_MAP: Record<string, LucideIcon> = {
  code: Code,
  server: Server,
  database: Database,
  wrench: Wrench,
};

// Text labels rather than a numeric/percentage score — the spec deliberately
// avoids fake precision about skill proficiency.
const LEVEL_LABELS: Record<Skill['level'], string> = {
  familiar: 'Familiar',
  proficient: 'Proficient',
  advanced: 'Advanced',
};

interface SkillTagProps {
  skill: Skill;
}

export function SkillTag({ skill }: SkillTagProps) {
  const Icon = ICON_MAP[skill.icon] ?? Sparkles;
  return (
    <div className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm text-fg-muted transition-colors hover:border-accent hover:text-fg">
      <Icon size={16} aria-hidden="true" />
      <span>{skill.name}</span>
      <span className="text-xs text-fg-muted/60">{LEVEL_LABELS[skill.level]}</span>
    </div>
  );
}
