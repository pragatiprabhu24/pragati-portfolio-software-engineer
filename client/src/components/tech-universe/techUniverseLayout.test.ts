import { describe, expect, it } from 'vitest';
import { buildOrbitRings, positionSkillsOnRing } from './techUniverseLayout';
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

describe('buildOrbitRings', () => {
  it('orders known categories Frontend, Backend, Databases, DevOps & Tools innermost to outermost', () => {
    const skills = [
      makeSkill({ id: 1, category: 'DevOps & Tools' }),
      makeSkill({ id: 2, category: 'Databases' }),
      makeSkill({ id: 3, category: 'Backend' }),
      makeSkill({ id: 4, category: 'Frontend' }),
    ];
    const rings = buildOrbitRings(skills);
    expect(rings.map((r) => r.category)).toEqual(['Frontend', 'Backend', 'Databases', 'DevOps & Tools']);
  });

  it('increases radius and duration for each successive ring', () => {
    const skills = [makeSkill({ category: 'Frontend' }), makeSkill({ category: 'Backend' })];
    const rings = buildOrbitRings(skills);
    expect(rings[1]!.radius).toBeGreaterThan(rings[0]!.radius);
    expect(rings[1]!.durationSeconds).toBeGreaterThan(rings[0]!.durationSeconds);
  });

  it('appends an unknown category outward without dropping it', () => {
    const skills = [makeSkill({ category: 'Frontend' }), makeSkill({ category: 'Mobile' })];
    const rings = buildOrbitRings(skills);
    expect(rings.map((r) => r.category)).toEqual(['Frontend', 'Mobile']);
  });

  it('labels rings with a zero-padded index and uppercased category', () => {
    const rings = buildOrbitRings([makeSkill({ category: 'Frontend' })]);
    expect(rings[0]!.label).toBe('01 / FRONTEND');
  });
});

describe('positionSkillsOnRing', () => {
  it('spaces skills evenly around 360 degrees', () => {
    const skills = [makeSkill({ id: 1 }), makeSkill({ id: 2 }), makeSkill({ id: 3 }), makeSkill({ id: 4 })];
    const positioned = positionSkillsOnRing(skills);
    expect(positioned.map((p) => p.angleDeg)).toEqual([0, 90, 180, 270]);
  });

  it('returns an empty array for no skills', () => {
    expect(positionSkillsOnRing([])).toEqual([]);
  });
});
