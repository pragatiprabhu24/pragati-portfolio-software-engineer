import { describe, it, expect } from 'vitest';
import { groupSkillsByCategory } from './groupSkillsByCategory';
import type { Skill } from '@/types';

function makeSkill(overrides: Partial<Skill>): Skill {
  return {
    id: 1,
    name: 'React',
    category: 'Frontend',
    level: 'proficient',
    icon: 'code',
    sortOrder: 0,
    createdAt: '',
    updatedAt: '',
    ...overrides,
  };
}

describe('groupSkillsByCategory', () => {
  it('groups skills by category, preserving first-seen category order', () => {
    const skills = [
      makeSkill({ id: 1, name: 'Node.js', category: 'Backend' }),
      makeSkill({ id: 2, name: 'React', category: 'Frontend' }),
      makeSkill({ id: 3, name: 'Express', category: 'Backend' }),
    ];
    const groups = groupSkillsByCategory(skills);
    expect(groups.map((g) => g.category)).toEqual(['Backend', 'Frontend']);
    expect(groups[0]!.skills).toHaveLength(2);
    expect(groups[1]!.skills).toHaveLength(1);
  });

  it('returns an empty array for no skills', () => {
    expect(groupSkillsByCategory([])).toEqual([]);
  });
});
