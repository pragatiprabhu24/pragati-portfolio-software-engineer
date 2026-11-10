import { describe, it, expect } from 'vitest';
import { generateFloatingLayout, shuffleDeterministic, pickSectionIcons } from './techEcosystemLayout';
import type { TechEcosystemIcon } from './techEcosystemIcons';

describe('generateFloatingLayout', () => {
  it('returns exactly `count` items', () => {
    expect(generateFloatingLayout('hero', 6)).toHaveLength(6);
  });

  it('is deterministic for the same seed', () => {
    const a = generateFloatingLayout('projects', 5);
    const b = generateFloatingLayout('projects', 5);
    expect(a).toEqual(b);
  });

  it('produces different layouts for different seeds', () => {
    const a = generateFloatingLayout('hero', 5);
    const b = generateFloatingLayout('contact', 5);
    expect(a).not.toEqual(b);
  });

  it('keeps every field within its declared bounds', () => {
    for (const item of generateFloatingLayout('about', 8)) {
      expect(item.topPercent).toBeGreaterThanOrEqual(6);
      expect(item.topPercent).toBeLessThanOrEqual(90);
      expect(item.leftPercent).toBeGreaterThanOrEqual(4);
      expect(item.leftPercent).toBeLessThanOrEqual(92);
      expect(item.layer).toBeGreaterThanOrEqual(0);
      expect(item.layer).toBeLessThanOrEqual(1);
      expect(['x', 'y']).toContain(item.driftAxis);
    }
  });

  it('keeps leftPercent out of the readable center column, in the left or right margin', () => {
    for (const item of generateFloatingLayout('projects', 12)) {
      expect(item.leftPercent <= 28 || item.leftPercent >= 72).toBe(true);
    }
  });
});

describe('shuffleDeterministic', () => {
  it('returns a permutation of the input (same elements, same length)', () => {
    const input = ['a', 'b', 'c', 'd'];
    const shuffled = shuffleDeterministic(input, 'seed-1');
    expect(shuffled).toHaveLength(input.length);
    expect([...shuffled].sort()).toEqual([...input].sort());
  });

  it('is deterministic for the same seed', () => {
    const input = ['a', 'b', 'c', 'd', 'e'];
    expect(shuffleDeterministic(input, 'seed-x')).toEqual(shuffleDeterministic(input, 'seed-x'));
  });

  it('does not mutate the input array', () => {
    const input = ['a', 'b', 'c'];
    const copy = [...input];
    shuffleDeterministic(input, 'seed-y');
    expect(input).toEqual(copy);
  });
});

describe('pickSectionIcons', () => {
  const pool: TechEcosystemIcon[] = [
    { id: 'a', label: 'A', category: 'Frontend', Icon: () => null },
    { id: 'b', label: 'B', category: 'Backend', Icon: () => null },
    { id: 'c', label: 'C', category: 'Backend', Icon: () => null },
    { id: 'd', label: 'D', category: 'Database', Icon: () => null },
    { id: 'e', label: 'E', category: 'Cloud', Icon: () => null },
  ];

  it("prefers icons matching the section's category hints", () => {
    const picked = pickSectionIcons('experience', 2, pool); // experience -> Backend/Engineering
    expect(picked.every((icon) => icon.category === 'Backend')).toBe(true);
  });

  it('tops up with the remaining pool when relevant icons run out', () => {
    const picked = pickSectionIcons('experience', 4, pool); // only 2 Backend icons exist in this pool
    expect(picked).toHaveLength(4);
  });

  it('falls back to a plain deterministic shuffle for an unknown seed', () => {
    const picked = pickSectionIcons('unknown-section', 3, pool);
    expect(picked).toHaveLength(3);
  });

  it('is deterministic for the same seed', () => {
    expect(pickSectionIcons('projects', 3, pool)).toEqual(pickSectionIcons('projects', 3, pool));
  });
});
