import type { Skill } from '@/types';

export interface OrbitRingConfig {
  category: string;
  label: string;
  skills: Skill[];
  radius: number;
  durationSeconds: number;
}

export interface PositionedSkill {
  skill: Skill;
  angleDeg: number;
}

// Known categories get a deliberate speed/radius progression (inner rings
// orbit faster, per the design brief). Any category added later via the
// admin's free-text category field still gets a ring — just appended
// outward in alphabetical order with the progression continued.
const PREFERRED_CATEGORY_ORDER = ['Frontend', 'Backend', 'Databases', 'DevOps & Tools'];

const BASE_RADIUS = 120;
const RADIUS_STEP = 70;
const BASE_DURATION = 26;
const DURATION_STEP = 16;

export function buildOrbitRings(skills: Skill[]): OrbitRingConfig[] {
  const grouped = new Map<string, Skill[]>();
  for (const skill of skills) {
    const existing = grouped.get(skill.category);
    if (existing) existing.push(skill);
    else grouped.set(skill.category, [skill]);
  }

  const categories = Array.from(grouped.keys()).sort((a, b) => {
    const ai = PREFERRED_CATEGORY_ORDER.indexOf(a);
    const bi = PREFERRED_CATEGORY_ORDER.indexOf(b);
    if (ai !== -1 && bi !== -1) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;
    return a.localeCompare(b);
  });

  return categories.map((category, i) => ({
    category,
    label: `${String(i + 1).padStart(2, '0')} / ${category.toUpperCase()}`,
    skills: grouped.get(category) ?? [],
    radius: BASE_RADIUS + i * RADIUS_STEP,
    durationSeconds: BASE_DURATION + i * DURATION_STEP,
  }));
}

export function positionSkillsOnRing(skills: Skill[]): PositionedSkill[] {
  const count = skills.length;
  return skills.map((skill, i) => ({ skill, angleDeg: (360 / count) * i }));
}
