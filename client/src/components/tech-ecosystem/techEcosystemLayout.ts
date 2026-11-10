import type { TechEcosystemIcon } from './techEcosystemIcons';

export interface FloatingLayoutItem {
  topPercent: number;
  leftPercent: number;
  /** 0 (far/small/faint) – 1 (near/large/brighter); drives the depth illusion. */
  layer: number;
  scale: number;
  blurPx: number;
  durationSeconds: number;
  delaySeconds: number;
  driftAxis: 'x' | 'y';
  driftPx: number;
  rotateDeg: number;
}

// Which categories a given section is most relevant to (e.g. Experience
// leans Backend/Engineering — Java, Spring Boot, REST APIs, Git, Docker —
// per the spec's "Experience: show more Java/Spring/API related elements").
// A seed not listed here (or an unrecognized one) falls back to a plain
// shuffle of the whole pool.
const SECTION_CATEGORY_HINTS: Record<string, ReadonlyArray<TechEcosystemIcon['category']>> = {
  hero: ['Frontend', 'Backend', 'Cloud', 'Engineering'],
  about: ['Frontend', 'Backend'],
  experience: ['Backend', 'Engineering'],
  skills: ['Frontend', 'Backend', 'Database', 'Cloud', 'Engineering'],
  projects: ['Frontend', 'Backend', 'Database', 'Cloud'],
  education: ['Frontend', 'Backend'],
  courses: ['Frontend', 'Backend', 'Engineering'],
  contact: ['Engineering'],
};

// FNV-1a string hash, seeds the PRNG below so a given section name always
// produces the same layout across renders/reloads without a shared module-
// level random-number stream (which would make layouts order-dependent).
function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// mulberry32 — small, dependency-free deterministic PRNG.
function mulberry32(seed: number): () => number {
  let a = seed;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function between(random: () => number, min: number, max: number): number {
  return min + random() * (max - min);
}

// Keeps the readable center column clear of icons — this portfolio's
// sections are single-column, centered text, so every generated horizontal
// position lands in the left margin [4,28] or the right margin [72,92]
// instead of a uniform spread across the full width. Vertical position
// (topPercent) is left as a full spread: text flows down the whole section,
// so there's no equivalent "safe middle band" on that axis.
function edgeBiasedPercent(random: () => number): number {
  const onLeftMargin = random() < 0.5;
  return onLeftMargin ? between(random, 4, 28) : between(random, 72, 92);
}

// Deterministic per-seed shuffle (Fisher-Yates driven by the seeded PRNG) so
// the same section always gets the same icon subset, but different sections
// don't all show the same icons in the same order.
export function shuffleDeterministic<T>(items: T[], seed: string): T[] {
  const random = mulberry32(hashSeed(seed));
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const temp = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = temp;
  }
  return copy;
}

// Biases icon selection toward technologies relevant to a section, while
// still always returning exactly `count` icons even if the relevant subset
// is smaller — the shortfall is topped up with a deterministic shuffle of
// the remaining pool, never returning fewer than requested.
export function pickSectionIcons(seed: string, count: number, pool: TechEcosystemIcon[]): TechEcosystemIcon[] {
  const hints = SECTION_CATEGORY_HINTS[seed];
  if (!hints) return shuffleDeterministic(pool, seed).slice(0, count);

  const relevant = pool.filter((icon) => hints.includes(icon.category));
  const rest = pool.filter((icon) => !hints.includes(icon.category));
  const picked = shuffleDeterministic(relevant, seed).slice(0, count);
  if (picked.length >= count) return picked;

  const topUp = shuffleDeterministic(rest, `${seed}-topup`).slice(0, count - picked.length);
  return [...picked, ...topUp];
}

// "Randomized-looking but deterministic" floating positions: scattered
// top/left percentages, a depth `layer` (drives scale/blur/opacity choices
// in the components that consume this), a float direction/speed, and a
// small rotation amplitude — never re-randomized between renders because
// it's seeded purely off the section name + index, not Math.random().
export function generateFloatingLayout(seed: string, count: number): FloatingLayoutItem[] {
  const random = mulberry32(hashSeed(`${seed}-layout`));
  return Array.from({ length: count }, (_, i) => {
    const layer = random();
    return {
      topPercent: between(random, 6, 90),
      leftPercent: edgeBiasedPercent(random),
      layer,
      scale: 0.7 + layer * 0.55,
      blurPx: layer < 0.35 ? Math.round(between(random, 1, 2)) : 0,
      durationSeconds: between(random, 14, 26),
      delaySeconds: between(random, 0, 6),
      driftAxis: i % 2 === 0 ? 'y' : 'x',
      driftPx: between(random, 10, 22),
      rotateDeg: between(random, -6, 6),
    };
  });
}
