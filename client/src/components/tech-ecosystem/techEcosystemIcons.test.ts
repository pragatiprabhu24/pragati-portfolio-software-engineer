import { describe, it, expect } from 'vitest';
import { TECH_ECOSYSTEM_ICONS } from './techEcosystemIcons';

describe('TECH_ECOSYSTEM_ICONS', () => {
  it('has at least twelve entries covering the full-stack identity', () => {
    expect(TECH_ECOSYSTEM_ICONS.length).toBeGreaterThanOrEqual(12);
  });

  it('has unique ids', () => {
    const ids = TECH_ECOSYSTEM_ICONS.map((icon) => icon.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every entry has a non-empty label and a renderable Icon component', () => {
    for (const icon of TECH_ECOSYSTEM_ICONS) {
      expect(icon.label.length).toBeGreaterThan(0);
      expect(['function', 'object']).toContain(typeof icon.Icon);
    }
  });
});
