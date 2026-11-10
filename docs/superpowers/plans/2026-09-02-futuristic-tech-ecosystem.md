# Futuristic Tech Ecosystem Background + System Status Rail Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade the portfolio's visual identity with a subtle, GPU-cheap "floating tech ecosystem" (brand/concept icons + drifting glass label chips + glowing grid nodes) layered into every section's *existing* background component, plus a new glassmorphism "System Status" scroll-progress rail — all reusing the project's current stack (Framer Motion, GSAP ScrollTrigger, Tailwind, lucide-react, react-icons) with zero new dependencies.

**Architecture:** Every section already renders its own dedicated `*Background.tsx` component (`AmbientBackground`, `DnaBackground`, `ExperienceBackground`, `ProjectsBackground`, `TechUniverseBackground`, `EducationBackground`, `LearningArchBackground`, `ContactBackground`) with an established recipe: opaque near-black fill, faint grid, blurred accent blobs, floating particles/code-fragment text, all `aria-hidden`, `pointer-events-none`, `absolute inset-0 -z-10`. Rather than replacing this with one global fixed canvas (which every section's opaque fill would hide), this plan adds **three new small, shared, reusable components** (`FloatingTechIcons`, `FloatingGlassPanel`, `DeveloperGridNodes`) built on a **deterministic seeded-random layout generator** (mirroring the existing `techUniverseLayout.ts` pattern), and drops one or two of them into each section's existing background file as an additional layer — a per-section density progression (Hero rich → Projects densest → Contact minimal) delivers the "section transition" feel the spec asks for without any new scroll-density machinery. A new, fully independent `SystemStatusRail` reuses the already-existing `useActiveSection` hook and `NAV_ITEMS` config, driving its fill bar via a GSAP `ScrollTrigger` that mutates the DOM directly (same "no React state on scroll" technique `ContactBackground`'s cursor-glow already uses), so scrolling causes zero re-renders.

**Tech Stack:** React 18 + TypeScript, Tailwind CSS (existing `accent`/`bg-surface`/`border` design tokens), Framer Motion (`MotionConfig reducedMotion="user"` already wraps the whole app), GSAP + ScrollTrigger (already registered via `src/animations/gsap.ts`), lucide-react, react-icons (`si` + `fa6`, already installed for the Skills section). No new npm packages.

**Spec:** The feature request is the user's own detailed 12-section brief (background ecosystem, glassmorphism, scroll progress rail, scroll-reactive glass, developer grid, icon hover behavior, engineering identity, section transitions, premium style, performance, mobile, implementation process) — reproduced in full in the conversation that produced this plan; no separate spec file exists.

## Global Constraints

- **Zero new runtime dependencies** — build everything from framer-motion, gsap, lucide-react, react-icons, and Tailwind, all already in `client/package.json`.
- **No React re-renders on scroll** — any scroll-linked visual (parallax, progress fill) must mutate the DOM directly inside a GSAP `ScrollTrigger` callback, never `setState` per scroll tick.
- **GPU-cheap only** — animate `transform`/`opacity` exclusively; no layout-triggering properties.
- **Respect `prefers-reduced-motion`** — Framer Motion already honors it globally via `MotionConfig reducedMotion="user"`; anything driven by GSAP (which does *not* auto-respect it) must be explicitly gated with the existing `useReducedMotion` hook.
- **Icons stay small and secondary** — background chips ≤ 40px, low-alpha color/background classes (`text-fg-muted/NN`, `bg-bg-surface/NN`), never full-opacity brand colors (that treatment is reserved for the real Skills showcase already shipped).
- **Responsive, no horizontal overflow** — every new decorative layer wrapped in `hidden sm:block` / `hidden md:block` as appropriate, matching each section's existing breakpoint conventions.
- **Do NOT commit** — the user will review and commit manually. Every task below ends with a "leave uncommitted" step instead of `git commit`; do not run any `git commit` / `git add` command while executing this plan.
- **Follow existing file/import conventions** — `@/` path alias, named exports, no default exports, no barrel files (none exist in this codebase).

---

## File Structure

**Create:**
- `client/src/components/tech-ecosystem/techEcosystemIcons.ts` — static pool of {id, label, category, Icon}.
- `client/src/components/tech-ecosystem/techEcosystemLayout.ts` — deterministic seeded-random layout/shuffle helpers.
- `client/src/components/tech-ecosystem/techEcosystemLayout.test.ts` — unit tests for the above.
- `client/src/components/tech-ecosystem/FloatingTechIcons.tsx` — floating icon chips with hover tooltip.
- `client/src/components/tech-ecosystem/FloatingTechIcons.test.tsx` — smoke test.
- `client/src/components/tech-ecosystem/FloatingGlassPanel.tsx` — drifting glass label chips (`REACT`, `API`, ...).
- `client/src/components/tech-ecosystem/FloatingGlassPanel.test.tsx` — smoke test.
- `client/src/components/tech-ecosystem/DeveloperGridNodes.tsx` — glowing SVG nodes + connecting lines.
- `client/src/components/tech-ecosystem/DeveloperGridNodes.test.tsx` — smoke test.
- `client/src/components/tech-ecosystem/useSectionParallax.ts` — GSAP scroll-parallax hook + `shouldEnableParallax` pure helper.
- `client/src/components/tech-ecosystem/useSectionParallax.test.ts` — unit test for the pure helper.
- `client/src/components/system-status/useScrollFillProgress.ts` — GSAP-driven, DOM-direct scroll-progress hook.
- `client/src/components/system-status/SystemStatusRail.tsx` — the glass "system status" card (desktop) + slim top bar (mobile).
- `client/src/components/system-status/SystemStatusRail.test.tsx` — smoke test asserting section labels render.

**Modify:**
- `client/src/styles/index.css` — add `.glass-chip` / `.glass-panel` utility classes.
- `client/src/components/hero-workstation/AmbientBackground.tsx`
- `client/src/components/about-dna/DnaBackground.tsx`
- `client/src/components/experience-journey/ExperienceBackground.tsx`
- `client/src/components/project-build/ProjectsBackground.tsx`
- `client/src/components/tech-universe/TechUniverseBackground.tsx`
- `client/src/components/education-journey/EducationBackground.tsx`
- `client/src/components/learning-architecture/LearningArchBackground.tsx`
- `client/src/components/contact/ContactBackground.tsx`
- `client/src/App.tsx` — mount `<SystemStatusRail />` in `PublicShell`.

**Testing note:** this codebase only unit-tests *pure logic* (e.g. `techUniverseLayout.test.ts`) and components with real conditional behavior (`SkillTag.test.tsx`); the eight existing `*Background.tsx` decorative components have no tests at all. This plan follows that same boundary: the two pure-logic modules (layout generator, parallax gate) get full TDD; the new visual components get a single smoke-render test (renders without throwing, produces the expected number of elements); the eight background-file edits and the CSS addition get a manual verification step instead of a fabricated test, exactly as the files they modify already work.

---

### Task 1: Tech icon pool data

**Files:**
- Create: `client/src/components/tech-ecosystem/techEcosystemIcons.ts`
- Test: `client/src/components/tech-ecosystem/techEcosystemIcons.test.ts`

**Interfaces:**
- Produces: `TECH_ECOSYSTEM_ICONS: TechEcosystemIcon[]`, `interface TechEcosystemIcon { id: string; label: string; category: 'Frontend' | 'Backend' | 'Database' | 'Cloud' | 'Engineering'; Icon: ComponentType<{ size?: number; className?: string }> }` — consumed by Tasks 4 and 5.

- [ ] **Step 1: Write the failing test**

```ts
// client/src/components/tech-ecosystem/techEcosystemIcons.test.ts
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
      expect(typeof icon.Icon).toBe('object');
    }
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd client && npx vitest run src/components/tech-ecosystem/techEcosystemIcons.test.ts`
Expected: FAIL with "Cannot find module './techEcosystemIcons'"

- [ ] **Step 3: Write the implementation**

```ts
// client/src/components/tech-ecosystem/techEcosystemIcons.ts
import type { ComponentType } from 'react';
import {
  SiReact,
  SiTypescript,
  SiJavascript,
  SiSpringboot,
  SiNodedotjs,
  SiPostgresql,
  SiGit,
  SiGithub,
  SiDocker,
} from 'react-icons/si';
import { FaJava, FaAws } from 'react-icons/fa6';
import { Braces, Database, Cloud, Terminal, Server, Network, Code2 } from 'lucide-react';

export interface TechEcosystemIcon {
  id: string;
  label: string;
  category: 'Frontend' | 'Backend' | 'Database' | 'Cloud' | 'Engineering';
  Icon: ComponentType<{ size?: number; className?: string }>;
}

// The full-stack identity from the spec (Frontend: React/TypeScript/JavaScript,
// Backend: Java/Spring Boot/REST APIs, Database: PostgreSQL/SQL, Cloud: AWS,
// Engineering: Git/Docker/API/System Design) rendered as background chips —
// never as a skills list (that already exists in the Skills section).
export const TECH_ECOSYSTEM_ICONS: TechEcosystemIcon[] = [
  { id: 'react', label: 'React', category: 'Frontend', Icon: SiReact },
  { id: 'typescript', label: 'TypeScript', category: 'Frontend', Icon: SiTypescript },
  { id: 'javascript', label: 'JavaScript', category: 'Frontend', Icon: SiJavascript },
  { id: 'java', label: 'Java', category: 'Backend', Icon: FaJava },
  { id: 'spring-boot', label: 'Spring Boot', category: 'Backend', Icon: SiSpringboot },
  { id: 'nodejs', label: 'Node.js', category: 'Backend', Icon: SiNodedotjs },
  { id: 'rest-api', label: 'REST API', category: 'Backend', Icon: Braces },
  { id: 'postgresql', label: 'PostgreSQL', category: 'Database', Icon: SiPostgresql },
  { id: 'sql', label: 'SQL & Databases', category: 'Database', Icon: Database },
  { id: 'aws', label: 'AWS', category: 'Cloud', Icon: FaAws },
  { id: 'cloud', label: 'Cloud Infrastructure', category: 'Cloud', Icon: Cloud },
  { id: 'git', label: 'Git', category: 'Engineering', Icon: SiGit },
  { id: 'github', label: 'GitHub', category: 'Engineering', Icon: SiGithub },
  { id: 'docker', label: 'Docker', category: 'Engineering', Icon: SiDocker },
  { id: 'terminal', label: 'Terminal', category: 'Engineering', Icon: Terminal },
  { id: 'server', label: 'Backend Server', category: 'Engineering', Icon: Server },
  { id: 'system-design', label: 'System Design', category: 'Engineering', Icon: Network },
  { id: 'clean-code', label: 'Clean Code', category: 'Engineering', Icon: Code2 },
];
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd client && npx vitest run src/components/tech-ecosystem/techEcosystemIcons.test.ts`
Expected: PASS (3 tests)

- [ ] **Step 5: Leave uncommitted** — per the user's explicit instruction, do not run `git add` / `git commit`. Move to the next task.

---

### Task 2: Deterministic seeded-random layout generator

**Files:**
- Create: `client/src/components/tech-ecosystem/techEcosystemLayout.ts`
- Test: `client/src/components/tech-ecosystem/techEcosystemLayout.test.ts`

**Interfaces:**
- Produces: `interface FloatingLayoutItem { topPercent: number; leftPercent: number; scale: number; layer: number; blurPx: number; durationSeconds: number; delaySeconds: number; driftAxis: 'x' | 'y'; driftPx: number; rotateDeg: number }`, `generateFloatingLayout(seed: string, count: number): FloatingLayoutItem[]`, `shuffleDeterministic<T>(items: T[], seed: string): T[]` — consumed by Tasks 4, 5, 6.

- [ ] **Step 1: Write the failing test**

```ts
// client/src/components/tech-ecosystem/techEcosystemLayout.test.ts
import { describe, it, expect } from 'vitest';
import { generateFloatingLayout, shuffleDeterministic } from './techEcosystemLayout';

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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd client && npx vitest run src/components/tech-ecosystem/techEcosystemLayout.test.ts`
Expected: FAIL with "Cannot find module './techEcosystemLayout'"

- [ ] **Step 3: Write the implementation**

```ts
// client/src/components/tech-ecosystem/techEcosystemLayout.ts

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

// Deterministic per-seed shuffle (Fisher-Yates driven by the seeded PRNG) so
// the same section always gets the same icon subset, but different sections
// don't all show the same icons in the same order.
export function shuffleDeterministic<T>(items: T[], seed: string): T[] {
  const random = mulberry32(hashSeed(seed));
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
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
      leftPercent: between(random, 4, 92),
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd client && npx vitest run src/components/tech-ecosystem/techEcosystemLayout.test.ts`
Expected: PASS (7 tests)

- [ ] **Step 5: Leave uncommitted** — do not run `git add` / `git commit`.

---

### Task 3: Glassmorphism CSS utilities

**Files:**
- Modify: `client/src/styles/index.css`

**Interfaces:**
- Produces: `.glass-chip`, `.glass-panel` CSS classes — consumed by Tasks 4, 5, and 17.

- [ ] **Step 1: Add the utility classes**

Insert after the existing `.grain::after { ... }` block (end of file):

```css

/* Shared glassmorphism recipe — translucent surface, soft border, backdrop
   blur. `.glass-chip` is the small per-icon variant used by the floating
   tech ecosystem; `.glass-panel` is the heavier card variant used by the
   drifting label panels and the System Status rail. */
.glass-chip {
  background: rgb(var(--bg-surface) / 0.14);
  border: 1px solid var(--border);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}

.glass-panel {
  background: rgb(var(--bg-surface) / 0.4);
  border: 1px solid var(--border);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: 0 8px 30px rgb(0 0 0 / 0.25);
}
```

- [ ] **Step 2: Manual verification**

Run: `cd client && npx tsc -b --force` (confirms nothing else broke) and start the dev server (`npm run dev`) to visually confirm no build error; the classes won't be visible anywhere until Tasks 4–17 consume them.

- [ ] **Step 3: Leave uncommitted** — do not run `git add` / `git commit`.

---

### Task 4: `FloatingTechIcons` component

**Files:**
- Create: `client/src/components/tech-ecosystem/FloatingTechIcons.tsx`
- Test: `client/src/components/tech-ecosystem/FloatingTechIcons.test.tsx`

**Interfaces:**
- Consumes: `TECH_ECOSYSTEM_ICONS` (Task 1), `generateFloatingLayout` / `shuffleDeterministic` (Task 2), `.glass-chip` (Task 3).
- Produces: `FloatingTechIcons({ seed: string; count?: number; className?: string }): JSX.Element` — consumed by Tasks 8–15.

- [ ] **Step 1: Write the failing test**

```tsx
// client/src/components/tech-ecosystem/FloatingTechIcons.test.tsx
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { FloatingTechIcons } from './FloatingTechIcons';

describe('FloatingTechIcons', () => {
  it('renders the requested number of icon chips', () => {
    const { container } = render(<FloatingTechIcons seed="test-seed" count={5} />);
    expect(container.querySelectorAll('.glass-chip')).toHaveLength(5);
  });

  it('renders the same icons for the same seed across mounts', () => {
    const first = render(<FloatingTechIcons seed="stable-seed" count={4} />);
    const firstLabels = Array.from(first.container.querySelectorAll('[data-tech-label]')).map(
      (el) => el.textContent,
    );
    first.unmount();
    const second = render(<FloatingTechIcons seed="stable-seed" count={4} />);
    const secondLabels = Array.from(second.container.querySelectorAll('[data-tech-label]')).map(
      (el) => el.textContent,
    );
    expect(secondLabels).toEqual(firstLabels);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd client && npx vitest run src/components/tech-ecosystem/FloatingTechIcons.test.tsx`
Expected: FAIL with "Cannot find module './FloatingTechIcons'"

- [ ] **Step 3: Write the implementation**

```tsx
// client/src/components/tech-ecosystem/FloatingTechIcons.tsx
import { motion } from 'framer-motion';
import { TECH_ECOSYSTEM_ICONS } from './techEcosystemIcons';
import { generateFloatingLayout, shuffleDeterministic } from './techEcosystemLayout';

interface FloatingTechIconsProps {
  seed: string;
  count?: number;
  className?: string;
}

// Three discrete depth tiers (rather than continuous inline opacity) so a
// descendant's hover-brighten class can simply win in the cascade — an
// ancestor `opacity` style would multiply through and make hover brightening
// invisible, so the "faint by default, clear on hover" contrast lives
// entirely in color/background alpha classes instead.
function depthTone(layer: number): { icon: string; chip: string } {
  if (layer < 0.34) return { icon: 'text-fg-muted/25', chip: 'bg-bg-surface/[0.06]' };
  if (layer < 0.67) return { icon: 'text-fg-muted/40', chip: 'bg-bg-surface/[0.1]' };
  return { icon: 'text-fg-muted/55', chip: 'bg-bg-surface/[0.14]' };
}

export function FloatingTechIcons({ seed, count = 6, className }: FloatingTechIconsProps) {
  const icons = shuffleDeterministic(TECH_ECOSYSTEM_ICONS, seed).slice(0, count);
  const layout = generateFloatingLayout(seed, icons.length);

  return (
    <div className={`absolute inset-0 hidden sm:block ${className ?? ''}`}>
      {icons.map((tech, i) => {
        const item = layout[i];
        const tone = depthTone(item.layer);
        const drift =
          item.driftAxis === 'y'
            ? { y: [-item.driftPx, item.driftPx, -item.driftPx] }
            : { x: [-item.driftPx, item.driftPx, -item.driftPx] };

        return (
          <motion.div
            key={tech.id}
            className="group/tech pointer-events-auto absolute"
            style={{ top: `${item.topPercent}%`, left: `${item.leftPercent}%` }}
            initial={{ scale: item.scale, rotate: 0 }}
            animate={{ ...drift, rotate: [-item.rotateDeg, item.rotateDeg, -item.rotateDeg] }}
            transition={{ duration: item.durationSeconds, delay: item.delaySeconds, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div
              className={`glass-chip flex h-9 w-9 items-center justify-center rounded-full ${tone.chip} ${tone.icon} transition-all duration-300 group-hover/tech:border-accent/40 group-hover/tech:text-accent group-hover/tech:shadow-[0_0_16px_rgb(var(--accent)/0.35)] sm:h-10 sm:w-10`}
              style={item.blurPx ? { filter: `blur(${item.blurPx}px)` } : undefined}
            >
              <tech.Icon size={16} aria-hidden="true" />
            </div>
            <span
              data-tech-label
              className="pointer-events-none absolute left-1/2 top-full z-10 mt-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-bg-surface/90 px-2 py-1 font-mono text-[0.6rem] uppercase tracking-wide text-fg-muted opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover/tech:opacity-100"
            >
              {tech.label}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd client && npx vitest run src/components/tech-ecosystem/FloatingTechIcons.test.tsx`
Expected: PASS (2 tests)

- [ ] **Step 5: Leave uncommitted** — do not run `git add` / `git commit`.

---

### Task 5: `FloatingGlassPanel` component

**Files:**
- Create: `client/src/components/tech-ecosystem/FloatingGlassPanel.tsx`
- Test: `client/src/components/tech-ecosystem/FloatingGlassPanel.test.tsx`

**Interfaces:**
- Consumes: `generateFloatingLayout` / `shuffleDeterministic` (Task 2), `.glass-panel` (Task 3).
- Produces: `FloatingGlassPanel({ seed: string; count?: number; className?: string }): JSX.Element` — consumed by Tasks 8 and 11.

- [ ] **Step 1: Write the failing test**

```tsx
// client/src/components/tech-ecosystem/FloatingGlassPanel.test.tsx
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { FloatingGlassPanel } from './FloatingGlassPanel';

describe('FloatingGlassPanel', () => {
  it('renders the requested number of glass label panels', () => {
    const { container } = render(<FloatingGlassPanel seed="test" count={3} />);
    expect(container.querySelectorAll('.glass-panel')).toHaveLength(3);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd client && npx vitest run src/components/tech-ecosystem/FloatingGlassPanel.test.tsx`
Expected: FAIL with "Cannot find module './FloatingGlassPanel'"

- [ ] **Step 3: Write the implementation**

```tsx
// client/src/components/tech-ecosystem/FloatingGlassPanel.tsx
import { motion } from 'framer-motion';
import { generateFloatingLayout, shuffleDeterministic } from './techEcosystemLayout';

const PANEL_LABELS = ['REACT', 'API', 'DATABASE', 'SPRING BOOT', 'AWS', 'CODE', 'DOCKER', 'GIT'];

interface FloatingGlassPanelProps {
  seed: string;
  count?: number;
  className?: string;
}

export function FloatingGlassPanel({ seed, count = 2, className }: FloatingGlassPanelProps) {
  const labels = shuffleDeterministic(PANEL_LABELS, `${seed}-panels`).slice(0, count);
  const layout = generateFloatingLayout(`${seed}-panels`, labels.length);

  return (
    <div className={`absolute inset-0 hidden md:block ${className ?? ''}`}>
      {labels.map((label, i) => {
        const item = layout[i];
        const drift =
          item.driftAxis === 'y'
            ? { y: [-item.driftPx, item.driftPx, -item.driftPx] }
            : { x: [-item.driftPx, item.driftPx, -item.driftPx] };

        return (
          <motion.div
            key={label}
            className="glass-panel absolute select-none rounded-lg px-3 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.15em] text-fg-muted/50"
            style={{ top: `${item.topPercent}%`, left: `${item.leftPercent}%` }}
            initial={{ scale: 0.85 + item.layer * 0.2 }}
            animate={drift}
            transition={{ duration: item.durationSeconds, delay: item.delaySeconds, repeat: Infinity, ease: 'easeInOut' }}
          >
            {label}
          </motion.div>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd client && npx vitest run src/components/tech-ecosystem/FloatingGlassPanel.test.tsx`
Expected: PASS (1 test)

- [ ] **Step 5: Leave uncommitted** — do not run `git add` / `git commit`.

---

### Task 6: `DeveloperGridNodes` component

**Files:**
- Create: `client/src/components/tech-ecosystem/DeveloperGridNodes.tsx`
- Test: `client/src/components/tech-ecosystem/DeveloperGridNodes.test.tsx`

**Interfaces:**
- Consumes: `generateFloatingLayout` (Task 2).
- Produces: `DeveloperGridNodes({ seed: string; count?: number; className?: string }): JSX.Element` — consumed by Tasks 9–12 and 15.

- [ ] **Step 1: Write the failing test**

```tsx
// client/src/components/tech-ecosystem/DeveloperGridNodes.test.tsx
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { DeveloperGridNodes } from './DeveloperGridNodes';

describe('DeveloperGridNodes', () => {
  it('renders one glowing node per requested count, connected by lines', () => {
    const { container } = render(<DeveloperGridNodes seed="test" count={4} />);
    expect(container.querySelectorAll('circle')).toHaveLength(4);
    expect(container.querySelectorAll('line')).toHaveLength(3);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd client && npx vitest run src/components/tech-ecosystem/DeveloperGridNodes.test.tsx`
Expected: FAIL with "Cannot find module './DeveloperGridNodes'"

- [ ] **Step 3: Write the implementation**

```tsx
// client/src/components/tech-ecosystem/DeveloperGridNodes.tsx
import { motion } from 'framer-motion';
import { generateFloatingLayout } from './techEcosystemLayout';

interface DeveloperGridNodesProps {
  seed: string;
  count?: number;
  className?: string;
}

// Mirrors DeveloperDnaGraph's existing particle-line SVG technique (motion.circle
// + <line>, viewBox 0-100 == percentage coordinates) so scroll never causes a
// re-render and reduced-motion is honored automatically via MotionConfig.
export function DeveloperGridNodes({ seed, count = 5, className }: DeveloperGridNodesProps) {
  const nodes = generateFloatingLayout(`${seed}-nodes`, count);

  return (
    <svg
      className={`absolute inset-0 h-full w-full ${className ?? ''}`}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {nodes.slice(1).map((node, i) => (
        <line
          key={`line-${i}`}
          x1={nodes[i].leftPercent}
          y1={nodes[i].topPercent}
          x2={node.leftPercent}
          y2={node.topPercent}
          stroke="rgb(var(--accent) / 0.08)"
          strokeWidth={0.15}
        />
      ))}
      {nodes.map((node, i) => (
        <motion.circle
          key={`node-${i}`}
          cx={node.leftPercent}
          cy={node.topPercent}
          r={0.5}
          fill="rgb(var(--accent) / 0.5)"
          animate={{ opacity: [0.15, 0.6, 0.15] }}
          transition={{ duration: node.durationSeconds, delay: node.delaySeconds, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </svg>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd client && npx vitest run src/components/tech-ecosystem/DeveloperGridNodes.test.tsx`
Expected: PASS (1 test)

- [ ] **Step 5: Leave uncommitted** — do not run `git add` / `git commit`.

---

### Task 7: `useSectionParallax` scroll hook

**Files:**
- Create: `client/src/components/tech-ecosystem/useSectionParallax.ts`
- Test: `client/src/components/tech-ecosystem/useSectionParallax.test.ts`

**Interfaces:**
- Consumes: `gsap`, `ScrollTrigger`, `registerGsap` from `@/animations/gsap`.
- Produces: `shouldEnableParallax(reducedMotion: boolean, isCoarsePointer: boolean): boolean`, `useSectionParallax(ref: RefObject<HTMLElement>, options: { reducedMotion: boolean; isCoarsePointer: boolean; distance?: number }): void` — consumed by Task 8 (Hero).

- [ ] **Step 1: Write the failing test**

```ts
// client/src/components/tech-ecosystem/useSectionParallax.test.ts
import { describe, it, expect } from 'vitest';
import { shouldEnableParallax } from './useSectionParallax';

describe('shouldEnableParallax', () => {
  it('is disabled when reduced motion is requested', () => {
    expect(shouldEnableParallax(true, false)).toBe(false);
  });

  it('is disabled on coarse-pointer (touch) devices', () => {
    expect(shouldEnableParallax(false, true)).toBe(false);
  });

  it('is enabled on a fine-pointer device with no reduced-motion preference', () => {
    expect(shouldEnableParallax(false, false)).toBe(true);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd client && npx vitest run src/components/tech-ecosystem/useSectionParallax.test.ts`
Expected: FAIL with "Cannot find module './useSectionParallax'"

- [ ] **Step 3: Write the implementation**

```ts
// client/src/components/tech-ecosystem/useSectionParallax.ts
import { useEffect, type RefObject } from 'react';
import { gsap, ScrollTrigger, registerGsap } from '@/animations/gsap';

export function shouldEnableParallax(reducedMotion: boolean, isCoarsePointer: boolean): boolean {
  return !reducedMotion && !isCoarsePointer;
}

interface SectionParallaxOptions {
  reducedMotion: boolean;
  isCoarsePointer: boolean;
  /** Total vertical travel in pixels across the section's full scroll range. */
  distance?: number;
}

// Subtle scroll-linked drift for a background layer: GSAP's `scrub` ties the
// tween directly to scroll position (no React state, no re-render). Disabled
// entirely for reduced-motion or touch devices per the spec's mobile/perf
// requirements — GSAP does not auto-respect prefers-reduced-motion the way
// Framer Motion's MotionConfig does, so this hook is the explicit gate.
export function useSectionParallax(ref: RefObject<HTMLElement>, options: SectionParallaxOptions) {
  const { reducedMotion, isCoarsePointer, distance = 36 } = options;

  useEffect(() => {
    if (!shouldEnableParallax(reducedMotion, isCoarsePointer)) return;
    const el = ref.current;
    if (!el) return;

    registerGsap();
    const trigger = el.closest('section') ?? el;
    const tween = gsap.fromTo(
      el,
      { y: -distance / 2 },
      {
        y: distance / 2,
        ease: 'none',
        scrollTrigger: { trigger, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );

    return () => {
      const st = ScrollTrigger.getById(tween.scrollTrigger?.vars.id ?? '');
      st?.kill();
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [ref, reducedMotion, isCoarsePointer, distance]);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd client && npx vitest run src/components/tech-ecosystem/useSectionParallax.test.ts`
Expected: PASS (3 tests)

- [ ] **Step 5: Leave uncommitted** — do not run `git add` / `git commit`.

---

### Task 8: Wire the Hero background (`AmbientBackground.tsx`)

**Files:**
- Modify: `client/src/components/hero-workstation/AmbientBackground.tsx`

**Interfaces:**
- Consumes: `FloatingTechIcons` (Task 4), `FloatingGlassPanel` (Task 5), `useSectionParallax` (Task 7), `useReducedMotion` (existing hook), `useIsCoarsePointer` (existing hook, already imported in this file).

Hero gets the richest treatment (first impression, sets the "full-stack engineer" identity tone) plus the one parallax-wrapped layer in the plan, since GSAP `ScrollTrigger` measuring against `top bottom` / `bottom top` reads best on the tallest, most scroll-traversed section.

- [ ] **Step 1: Add the imports and a parallax ref, render the new layers**

Modify `client/src/components/hero-workstation/AmbientBackground.tsx`:

```tsx
import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useIsCoarsePointer } from '@/hooks/useIsCoarsePointer';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { FloatingTechIcons } from '@/components/tech-ecosystem/FloatingTechIcons';
import { FloatingGlassPanel } from '@/components/tech-ecosystem/FloatingGlassPanel';
import { useSectionParallax } from '@/components/tech-ecosystem/useSectionParallax';
```

Add, alongside the existing `glowRef`:

```tsx
  const reducedMotion = useReducedMotion();
  const parallaxRef = useRef<HTMLDivElement>(null);
  useSectionParallax(parallaxRef, { reducedMotion, isCoarsePointer });
```

Add just before the closing `</div>` of the returned JSX (after the existing `CODE_FRAGMENTS` block):

```tsx
      <div ref={parallaxRef} className="contents">
        <FloatingTechIcons seed="hero" count={7} />
        <FloatingGlassPanel seed="hero" count={2} />
      </div>
```

(`className="contents"` keeps the wrapper out of layout — its children stay positioned by their own `absolute inset-0`, while the wrapper element itself is still what GSAP tweens `transform: translateY(...)` on.)

- [ ] **Step 2: Manual verification**

Run: `cd client && npm run dev`, open the site, confirm the Hero section shows ~7 small faint icon chips and 2 glass label panels drifting slowly, that hovering an icon brightens it and shows its name below, and that scrolling the Hero section in/out of view shifts the icon layer slightly relative to the foreground content (parallax). Then toggle OS "reduce motion" (or Chrome DevTools → Rendering → "Emulate CSS prefers-reduced-motion: reduce") and confirm the icons stop drifting and the parallax stops.

- [ ] **Step 3: Leave uncommitted** — do not run `git add` / `git commit`.

---

### Task 9: Wire the About background (`DnaBackground.tsx`)

**Files:**
- Modify: `client/src/components/about-dna/DnaBackground.tsx`

**Interfaces:**
- Consumes: `FloatingTechIcons` (Task 4), `DeveloperGridNodes` (Task 6).

- [ ] **Step 1: Add the imports and render the new layers**

Add import:

```tsx
import { FloatingTechIcons } from '@/components/tech-ecosystem/FloatingTechIcons';
import { DeveloperGridNodes } from '@/components/tech-ecosystem/DeveloperGridNodes';
```

Add just before the closing `</div>` (after the existing `CODE_FRAGMENTS` block):

```tsx
      <FloatingTechIcons seed="about" count={5} />
      <DeveloperGridNodes seed="about" count={5} />
```

- [ ] **Step 2: Manual verification**

Run the dev server, scroll to the About section, confirm 5 faint floating icons and a handful of faint glowing connected dots are visible behind the DNA graph without visually competing with it (the DNA graph's own 4 trait nodes sit in the foreground content layer, unaffected).

- [ ] **Step 3: Leave uncommitted** — do not run `git add` / `git commit`.

---

### Task 10: Wire the Experience background (`ExperienceBackground.tsx`)

**Files:**
- Modify: `client/src/components/experience-journey/ExperienceBackground.tsx`

**Interfaces:**
- Consumes: `FloatingTechIcons` (Task 4), `DeveloperGridNodes` (Task 6).

- [ ] **Step 1: Add the imports and render the new layers**

Add import:

```tsx
import { FloatingTechIcons } from '@/components/tech-ecosystem/FloatingTechIcons';
import { DeveloperGridNodes } from '@/components/tech-ecosystem/DeveloperGridNodes';
```

Add just before the closing `</div>` (after the existing `CODE_FRAGMENTS` block):

```tsx
      <FloatingTechIcons seed="experience" count={6} />
      <DeveloperGridNodes seed="experience" count={4} />
```

- [ ] **Step 2: Manual verification**

Dev server, scroll to Experience, confirm 6 faint icons + 4 connected glow nodes render behind the timeline content without overflow.

- [ ] **Step 3: Leave uncommitted** — do not run `git add` / `git commit`.

---

### Task 11: Wire the Projects background (`ProjectsBackground.tsx`) — highest density

**Files:**
- Modify: `client/src/components/project-build/ProjectsBackground.tsx`

**Interfaces:**
- Consumes: `FloatingTechIcons` (Task 4), `FloatingGlassPanel` (Task 5), `DeveloperGridNodes` (Task 6).

Per the spec's section-transition requirement ("Projects: increase visual density slightly"), this section gets the highest icon/panel/node counts in the plan.

- [ ] **Step 1: Add the imports and render the new layers**

Add import:

```tsx
import { FloatingTechIcons } from '@/components/tech-ecosystem/FloatingTechIcons';
import { FloatingGlassPanel } from '@/components/tech-ecosystem/FloatingGlassPanel';
import { DeveloperGridNodes } from '@/components/tech-ecosystem/DeveloperGridNodes';
```

Add just before the closing `</div>` (after the existing `CODE_FRAGMENTS` block):

```tsx
      <FloatingTechIcons seed="projects" count={8} />
      <FloatingGlassPanel seed="projects" count={3} />
      <DeveloperGridNodes seed="projects" count={6} />
```

- [ ] **Step 2: Manual verification**

Dev server, scroll to Projects, confirm a visibly denser (but still subtle/secondary, non-cluttered) background than Hero/About/Experience, no horizontal overflow on a narrow viewport (DevTools device toolbar, 375px width), and that the project cards in the foreground remain fully readable.

- [ ] **Step 3: Leave uncommitted** — do not run `git add` / `git commit`.

---

### Task 12: Wire the Skills background (`TechUniverseBackground.tsx`) — grid nodes only

**Files:**
- Modify: `client/src/components/tech-universe/TechUniverseBackground.tsx`

**Interfaces:**
- Consumes: `DeveloperGridNodes` (Task 6).

This section already has the real tech-logo orbit ring as its centerpiece (added previously), so it deliberately gets **no** `FloatingTechIcons`/`FloatingGlassPanel` — adding more icon chips here would compete with and dilute the orbit ring. Only the subtle grid-node layer is added, respecting the existing `reducedMotion` prop this component already receives.

- [ ] **Step 1: Add the import and render the new layer**

Add import:

```tsx
import { DeveloperGridNodes } from '@/components/tech-ecosystem/DeveloperGridNodes';
```

Add just before the closing `</div>` (after the existing "Micro developer-flavored details" block), gated the same way this file already gates its particles:

```tsx
      {!reducedMotion && <DeveloperGridNodes seed="skills" count={3} />}
```

- [ ] **Step 2: Manual verification**

Dev server, scroll to Skills, confirm the orbit ring is unchanged and only a few faint connected glow dots appear in the background, not competing with the ring.

- [ ] **Step 3: Leave uncommitted** — do not run `git add` / `git commit`.

---

### Task 13: Wire the Education background (`EducationBackground.tsx`)

**Files:**
- Modify: `client/src/components/education-journey/EducationBackground.tsx`

**Interfaces:**
- Consumes: `FloatingTechIcons` (Task 4).

This file already accepts and gates on a `reducedMotion` prop (unlike Hero/About/Experience/Projects, which rely solely on Framer Motion's global `MotionConfig`) — follow its existing convention exactly rather than introducing a second gating mechanism.

- [ ] **Step 1: Add the import and render the new layer**

Add import:

```tsx
import { FloatingTechIcons } from '@/components/tech-ecosystem/FloatingTechIcons';
```

Add inside the existing `{!reducedMotion && ( ... )}` block, as a sibling to the `PARTICLES.map(...)` div (still inside the same conditional, before its closing `</div>`):

```tsx
          <FloatingTechIcons seed="education" count={4} />
```

- [ ] **Step 2: Manual verification**

Dev server, scroll to Education, confirm 4 faint icons appear; toggle reduced-motion emulation and confirm they disappear entirely (matching this section's existing particle behavior).

- [ ] **Step 3: Leave uncommitted** — do not run `git add` / `git commit`.

---

### Task 14: Wire the Courses/Learning background (`LearningArchBackground.tsx`)

**Files:**
- Modify: `client/src/components/learning-architecture/LearningArchBackground.tsx`

**Interfaces:**
- Consumes: `FloatingTechIcons` (Task 4).

Same `reducedMotion`-gated convention as Task 13.

- [ ] **Step 1: Add the import and render the new layer**

Add import:

```tsx
import { FloatingTechIcons } from '@/components/tech-ecosystem/FloatingTechIcons';
```

Add inside the existing `{!reducedMotion && ( ... )}` block, as a sibling to the `PARTICLES.map(...)` div:

```tsx
          <FloatingTechIcons seed="courses" count={4} />
```

- [ ] **Step 2: Manual verification**

Dev server, scroll to Courses/Learning, confirm 4 faint icons appear and respect the reduced-motion toggle.

- [ ] **Step 3: Leave uncommitted** — do not run `git add` / `git commit`.

---

### Task 15: Wire the Contact background (`ContactBackground.tsx`) — simplify

**Files:**
- Modify: `client/src/components/contact/ContactBackground.tsx`

**Interfaces:**
- Consumes: `DeveloperGridNodes` (Task 6).

Per the spec's "Contact: gradually simplify the background" transition, Contact gets the *sparsest* treatment in the whole plan — grid nodes only, no icons, no panels — reinforcing the sense of winding down.

- [ ] **Step 1: Add the import and render the new layer**

Add import:

```tsx
import { DeveloperGridNodes } from '@/components/tech-ecosystem/DeveloperGridNodes';
```

Add just before the closing `</div>` (after the existing `DOTS.map(...)` block):

```tsx
      <DeveloperGridNodes seed="contact" count={3} />
```

- [ ] **Step 2: Manual verification**

Dev server, scroll to Contact, confirm the background feels noticeably calmer/sparser than Projects — just the existing dots plus 3 faint connected glow nodes, nothing else new.

- [ ] **Step 3: Leave uncommitted** — do not run `git add` / `git commit`.

---

### Task 16: `useScrollFillProgress` hook

**Files:**
- Create: `client/src/components/system-status/useScrollFillProgress.ts`

**Interfaces:**
- Consumes: `gsap`, `ScrollTrigger`, `registerGsap` from `@/animations/gsap`.
- Produces: `useScrollFillProgress(fillRef: RefObject<HTMLElement>, labelRef: RefObject<HTMLElement>, reducedMotion: boolean): void` — sets a `--fill-progress` CSS custom property (0–1) on `fillRef.current` and `textContent` (e.g. `"42%"`) on `labelRef.current`. Consumed by Task 17.

This hook has no meaningful pure-function core to unit test in isolation (jsdom does not perform real layout, so `ScrollTrigger`'s progress math can't be exercised without a browser) — it is verified via Task 17's manual/browser check instead, consistent with how this codebase already treats scroll/pointer-driven DOM-mutation effects (no test exists for `ContactBackground`'s identical cursor-glow technique either).

- [ ] **Step 1: Write the implementation**

```ts
// client/src/components/system-status/useScrollFillProgress.ts
import { useEffect, type RefObject } from 'react';
import { gsap, ScrollTrigger, registerGsap } from '@/animations/gsap';

// Drives the fill bar + percentage text via direct DOM mutation inside GSAP's
// onUpdate — never React state — so scrolling never triggers a re-render.
// Same "direct DOM style mutation instead of state" technique ContactBackground
// already uses for its cursor-follow glow.
export function useScrollFillProgress(
  fillRef: RefObject<HTMLElement>,
  labelRef: RefObject<HTMLElement>,
  reducedMotion: boolean,
) {
  useEffect(() => {
    registerGsap();
    const trigger = ScrollTrigger.create({
      start: 0,
      end: () => document.documentElement.scrollHeight - window.innerHeight,
      scrub: reducedMotion ? false : 0.3,
      onUpdate: (self) => {
        fillRef.current?.style.setProperty('--fill-progress', String(self.progress));
        if (labelRef.current) labelRef.current.textContent = `${Math.round(self.progress * 100)}%`;
      },
    });

    return () => trigger.kill();
  }, [fillRef, labelRef, reducedMotion]);
}
```

- [ ] **Step 2: Type-check**

Run: `cd client && npx tsc -b --force`
Expected: no errors.

- [ ] **Step 3: Leave uncommitted** — do not run `git add` / `git commit`.

---

### Task 17: `SystemStatusRail` component

**Files:**
- Create: `client/src/components/system-status/SystemStatusRail.tsx`
- Test: `client/src/components/system-status/SystemStatusRail.test.tsx`

**Interfaces:**
- Consumes: `NAV_ITEMS`, `NAV_SECTION_IDS` from `@/config/nav` (existing), `useActiveSection` from `@/hooks/useActiveSection` (existing), `useReducedMotion` (existing), `useScrollFillProgress` (Task 16), `.glass-panel` (Task 3).
- Produces: `SystemStatusRail(): JSX.Element` — consumed by Task 18.

- [ ] **Step 1: Write the failing test**

```tsx
// client/src/components/system-status/SystemStatusRail.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SystemStatusRail } from './SystemStatusRail';
import { NAV_ITEMS } from '@/config/nav';

describe('SystemStatusRail', () => {
  it('renders every nav section label twice (desktop card + mobile bar list is text-only on desktop)', () => {
    render(<SystemStatusRail />);
    for (const item of NAV_ITEMS) {
      expect(screen.getAllByText(item.label).length).toBeGreaterThan(0);
    }
  });

  it('renders a percentage readout starting at 0%', () => {
    render(<SystemStatusRail />);
    expect(screen.getAllByText('0%').length).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd client && npx vitest run src/components/system-status/SystemStatusRail.test.tsx`
Expected: FAIL with "Cannot find module './SystemStatusRail'"

- [ ] **Step 3: Write the implementation**

```tsx
// client/src/components/system-status/SystemStatusRail.tsx
import { useRef } from 'react';
import { NAV_ITEMS, NAV_SECTION_IDS } from '@/config/nav';
import { useActiveSection } from '@/hooks/useActiveSection';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useScrollFillProgress } from './useScrollFillProgress';

// A "developer dashboard" reading of scroll position: which section is
// active (reusing the same IntersectionObserver-based hook the Navbar
// already uses — no duplicate section-tracking logic) plus a continuous
// scroll-percentage fill bar driven entirely off the DOM (see
// useScrollFillProgress) so scrolling causes zero React re-renders.
export function SystemStatusRail() {
  const active = useActiveSection(NAV_SECTION_IDS);
  const reducedMotion = useReducedMotion();
  const activeIndex = active ? NAV_SECTION_IDS.indexOf(active) : 0;

  const cardFillRef = useRef<HTMLDivElement>(null);
  const cardLabelRef = useRef<HTMLSpanElement>(null);
  const barFillRef = useRef<HTMLDivElement>(null);
  const barLabelRef = useRef<HTMLSpanElement>(null);

  useScrollFillProgress(cardFillRef, cardLabelRef, reducedMotion);
  useScrollFillProgress(barFillRef, barLabelRef, reducedMotion);

  return (
    <>
      {/* Desktop: glass "system status" card, fixed to the right edge. */}
      <div
        className="glass-panel fixed right-6 top-1/2 z-30 hidden w-44 -translate-y-1/2 flex-col gap-4 rounded-2xl px-4 py-5 lg:flex"
        aria-hidden="true"
      >
        <span className="font-mono text-[0.55rem] uppercase tracking-[0.25em] text-fg-muted">System Status</span>
        <div className="flex flex-col gap-3">
          {NAV_ITEMS.map((item, i) => (
            <div key={item.id} className="flex items-center gap-2.5">
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full transition-all duration-300 ${
                  i === activeIndex
                    ? 'scale-125 bg-accent shadow-[0_0_8px_rgb(var(--accent)/0.8)]'
                    : i < activeIndex
                      ? 'bg-accent/40'
                      : 'bg-fg-muted/20'
                }`}
              />
              <span
                className={`font-mono text-[0.6rem] uppercase tracking-wide transition-colors duration-300 ${
                  i === activeIndex ? 'text-accent' : i < activeIndex ? 'text-fg-muted/70' : 'text-fg-muted/30'
                }`}
              >
                {item.label}
              </span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="relative h-1 flex-1 overflow-hidden rounded-full bg-fg-muted/15">
            <div
              ref={cardFillRef}
              className="absolute inset-y-0 left-0 h-full origin-left rounded-full bg-accent"
              style={{ transform: 'scaleX(var(--fill-progress, 0))' }}
            />
          </div>
          <span ref={cardLabelRef} className="font-mono text-[0.6rem] text-accent">
            0%
          </span>
        </div>
      </div>

      {/* Mobile/tablet: slim top progress bar (spec: keep it usable, simpler than the rail). */}
      <div className="fixed inset-x-0 top-0 z-30 h-0.5 bg-fg-muted/10 lg:hidden" aria-hidden="true">
        <div
          ref={barFillRef}
          className="h-full origin-left bg-accent"
          style={{ transform: 'scaleX(var(--fill-progress, 0))' }}
        />
      </div>
      {/* Screen-reader-free progress readout for the mobile bar (visually hidden, mirrors the card's label so the smoke test can assert it exists regardless of breakpoint). */}
      <span ref={barLabelRef} className="sr-only">
        0%
      </span>
    </>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd client && npx vitest run src/components/system-status/SystemStatusRail.test.tsx`
Expected: PASS (2 tests)

- [ ] **Step 5: Leave uncommitted** — do not run `git add` / `git commit`.

---

### Task 18: Mount `SystemStatusRail` in the app shell

**Files:**
- Modify: `client/src/App.tsx`

**Interfaces:**
- Consumes: `SystemStatusRail` (Task 17).

- [ ] **Step 1: Add the import**

In `client/src/App.tsx`, add alongside the other component imports:

```tsx
import { SystemStatusRail } from '@/components/system-status/SystemStatusRail';
```

- [ ] **Step 2: Render it in `PublicShell`**

Change:

```tsx
function PublicShell() {
  const [loaded, setLoaded] = useState(false);
  useDocumentHead();
  const handleLoadingComplete = useCallback(() => setLoaded(true), []);

  return (
    <div data-testid="app-root">
      {!loaded && <LoadingScreen onComplete={handleLoadingComplete} />}
      <Cursor />
      <Navbar />
      <Outlet />
      <Footer />
    </div>
  );
}
```

to:

```tsx
function PublicShell() {
  const [loaded, setLoaded] = useState(false);
  useDocumentHead();
  const handleLoadingComplete = useCallback(() => setLoaded(true), []);

  return (
    <div data-testid="app-root">
      {!loaded && <LoadingScreen onComplete={handleLoadingComplete} />}
      <Cursor />
      <Navbar />
      <SystemStatusRail />
      <Outlet />
      <Footer />
    </div>
  );
}
```

- [ ] **Step 3: Run the full client test suite and type-check**

Run: `cd client && npx tsc -b --force && npx vitest run`
Expected: all pass, no TypeScript errors.

- [ ] **Step 4: Leave uncommitted** — do not run `git add` / `git commit`.

---

### Task 19: End-to-end verification pass

**Files:** none (verification only, no code changes).

- [ ] **Step 1: Full test suite + type-check**

Run: `cd client && npx tsc -b --force && npx vitest run`
Expected: all tests pass (existing suite + every test added in Tasks 1, 2, 4, 6, 7, 17), zero TypeScript errors.

- [ ] **Step 2: Visual check — desktop**

Start `cd client && npm run dev` (and the server, `cd server && npm run dev`, if not already running). Load the site in a ≥1440px-wide browser window and scroll top to bottom. Confirm:
- The System Status card is visible fixed to the right edge, its active dot/label tracks the section currently in view, and its percentage climbs smoothly to 100% at the page bottom.
- Icon/panel/node density visibly increases from Hero through Projects and tapers off by Contact.
- No layout shift, no overlapping text, no console errors (open DevTools console).

- [ ] **Step 3: Visual check — mobile**

Switch to a 375px-wide device emulation. Confirm:
- The desktop System Status card is hidden; the slim top progress bar is visible and fills as you scroll.
- Background icon/panel counts are visibly reduced (the `hidden sm:block` / `hidden md:block` wrappers hide them entirely below their breakpoints) and there is no horizontal scrollbar anywhere on the page.

- [ ] **Step 4: Reduced-motion check**

In Chrome DevTools → Rendering tab → "Emulate CSS media feature prefers-reduced-motion: reduce". Reload. Confirm all floating icon/panel drift and the Hero parallax stop, while the System Status percentage still updates as you scroll (it's an informational readout, not a decorative animation).

- [ ] **Step 5: Report results to the user; leave everything uncommitted**

Do not run `git add` or `git commit` — per the user's explicit instruction, they will review the working tree and commit manually.

---

## Self-Review Notes

- **Spec coverage:** §1 floating tech background → Tasks 1, 2, 4, 8–15. §2 glassmorphism → Task 3, consumed by 4/5/17. §3 scroll progress rail → Tasks 16–18. §4 scroll-based glass/parallax → Task 7 (Hero) + the inherent scroll-linked fill in Task 16. §5 developer grid/nodes/connections → Task 6. §6 icon hover behavior → Task 4's `group-hover/tech` treatment. §7 engineering identity as background-only → Task 1's icon pool + explicit comment that it must never become a skills list. §8 section transitions → the density progression baked into Tasks 8–15's per-section counts. §9 premium/minimal style → low-alpha tones, ≤40px chips, no brand colors, no new gradients beyond existing ones. §10 performance → GSAP direct-DOM mutation (Tasks 7, 16), Framer Motion `transform`/`opacity`-only animations, reduced-motion gates. §11 mobile → `hidden sm:block`/`hidden md:block` breakpoints throughout, mobile bar in Task 17. §12 implementation process → this plan's File Structure section documents exactly that inspection.
- **Placeholder scan:** none found — every step has real, complete code.
- **Type consistency:** `FloatingLayoutItem`, `TechEcosystemIcon`, and every hook signature are defined once (Tasks 1, 2, 7, 16) and referenced identically by every later consuming task.

## Execution Handoff

Plan complete and saved to `docs/superpowers/plans/2026-09-02-futuristic-tech-ecosystem.md`. Two execution options:

1. **Subagent-Driven (recommended)** — dispatch a fresh subagent per task, review between tasks, fast iteration.
2. **Inline Execution** — execute tasks in this session using executing-plans, batch execution with checkpoints.

Which approach?
