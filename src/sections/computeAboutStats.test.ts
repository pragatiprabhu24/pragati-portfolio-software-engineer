import { describe, it, expect } from 'vitest';
import { computeAboutStats } from './computeAboutStats';
import type { Experience, Skill } from '@/types';

function makeExperience(overrides: Partial<Experience>): Experience {
  return {
    id: 1,
    company: 'Acme',
    position: 'Engineer',
    location: '',
    startDate: '2022-01',
    endDate: null,
    description: '',
    technologies: [],
    highlights: [],
    sortOrder: 0,
    createdAt: '',
    updatedAt: '',
    ...overrides,
  };
}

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

describe('computeAboutStats', () => {
  it('computes years experience from the earliest experience start date to now', () => {
    const experiences = [makeExperience({ startDate: '2020-01' }), makeExperience({ startDate: '2022-06' })];
    const stats = computeAboutStats(experiences, [], new Date('2026-01-15'));
    const years = stats.find((s) => s.label === 'Years Experience');
    expect(years?.value).toBe('6+');
  });

  it('counts distinct skill categories', () => {
    const skills = [
      makeSkill({ category: 'Frontend' }),
      makeSkill({ category: 'Backend' }),
      makeSkill({ category: 'Frontend' }),
    ];
    const stats = computeAboutStats([], skills, new Date());
    expect(stats.find((s) => s.label === 'Skill Categories')?.value).toBe('2');
  });

  it('counts the number of companies/experiences', () => {
    const experiences = [makeExperience({}), makeExperience({}), makeExperience({})];
    const stats = computeAboutStats(experiences, [], new Date());
    expect(stats.find((s) => s.label === 'Companies')?.value).toBe('3');
  });

  it('returns "0+" for years experience when there are no experiences yet', () => {
    const stats = computeAboutStats([], [], new Date());
    expect(stats.find((s) => s.label === 'Years Experience')?.value).toBe('0+');
  });
});
