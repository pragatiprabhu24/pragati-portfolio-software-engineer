import type { Skill } from '@/types';

interface SkillGroup {
  category: string;
  skills: Skill[];
}

export function groupSkillsByCategory(skills: Skill[]): SkillGroup[] {
  const groups = new Map<string, Skill[]>();
  for (const skill of skills) {
    const existing = groups.get(skill.category);
    if (existing) {
      existing.push(skill);
    } else {
      groups.set(skill.category, [skill]);
    }
  }
  return Array.from(groups.entries()).map(([category, categorySkills]) => ({ category, skills: categorySkills }));
}
