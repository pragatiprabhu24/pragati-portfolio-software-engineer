# Glass Tech Ecosystem Enhancement Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Close the gap between the existing "floating tech ecosystem" background (built in a prior plan) and this new, more detailed glassmorphic-technology-workspace spec — without rebuilding what already satisfies it.

**Architecture:** The prior plan already built the foundational pieces this spec asks for: real per-technology SVG icons (`react-icons`'s `si`/`fa6` sets, which *are* Simple Icons — already exactly what's requested), translucent glass containers, organic seeded-random placement, three-tier depth (opacity/scale/blur), section-by-section density progression, a "System Status" glass rail matching this spec's mockup almost exactly, and full reduced-motion/mobile handling. This plan does not replace any of that — it closes six concrete, verified gaps: (1) icons can currently land in the readable center column with no edge bias; (2) icon selection is pure random per section with no category relevance; (3) there is no real line connecting actual icon positions (the existing grid-node layer is a separate abstract system); (4) scroll parallax is wired on the Hero section only; (5) the glass chip is a circular icon-only badge with a hover-only label and no inner-highlight/ambient-glow at rest; (6) there is no larger "foreground" blurred glass shape (Layer 3). Each gap is closed by extending an existing file or adding one small new file inside the same `client/src/components/tech-ecosystem/` directory the prior plan established — no new directory, no new component tree, no parallel system.

**Tech Stack:** Same as the existing implementation — React 18 + TypeScript, Tailwind, Framer Motion, GSAP + ScrollTrigger, lucide-react, react-icons. No new dependencies.

**Spec:** The feature request is the user's own detailed message (glassmorphic technology background, real SVG icons via Simple Icons, glass card containers with depth, organic center-avoiding placement, per-icon animation, scroll parallax, three depth layers, abstract tech connections with traveling nodes, a glassmorphism "System Status" panel, section-aware background behavior, premium/non-cluttered visual style, full responsiveness, performance constraints) — reproduced in full in the conversation that produced this plan. It supersedes/extends the spec behind `docs/superpowers/plans/2026-09-02-futuristic-tech-ecosystem.md`, which this plan's Architecture section explains is already ~80% of the way there.

## Global Constraints

- **Zero new runtime dependencies** — everything already installed (`framer-motion`, `gsap`, `lucide-react`, `react-icons`) is sufficient.
- **No React re-renders on scroll** — any new scroll-linked visual reuses the existing GSAP-ScrollTrigger-with-DOM-mutation pattern (`useSectionParallax`, `useScrollFillProgress`), never `setState` per scroll tick.
- **GPU-cheap only** — `transform`/`opacity` exclusively.
- **Respect `prefers-reduced-motion`** — Framer Motion components get this for free via the app-wide `MotionConfig`; any new GSAP usage must reuse `useSectionParallax`'s existing `shouldEnableParallax` gate, not invent a second one.
- **Icons stay small (≤40px) and secondary**, low-alpha classes — this plan does not introduce full-opacity brand colors anywhere in the background layer.
- **Keep the readable center column clear of icons** — this is a *new*, explicit constraint this plan adds (see Task 1); every section's single-column text must never have a floating chip land behind it.
- **Do not touch portfolio section content or layout** — every change in this plan is confined to `*Background.tsx` files, the `tech-ecosystem/`/`system-status/` directories, and `index.css`'s glass utility classes. No section component (`Hero.tsx`, `About.tsx`, etc.) or its content/copy/layout changes.
- **Responsive, no horizontal overflow** — new/changed elements keep the existing `hidden sm:block`/`hidden md:block` breakpoint conventions.
- **Do NOT commit** — the user will review and commit manually. Every task ends with "leave uncommitted," never `git add`/`git commit`.
- **Follow existing conventions** — `@/` path alias, named exports, no default exports, no barrel files.

---

## File Structure

**Create:**
- `client/src/components/tech-ecosystem/GlassTechCard.tsx` — the reusable glass container (extracted presentational component).
- `client/src/components/tech-ecosystem/FloatingTechIcon.tsx` — a single animated icon unit (extracted from `FloatingTechIcons.tsx`'s render loop).
- `client/src/components/tech-ecosystem/TechConnections.tsx` — draws thin lines + an occasional traveling glow node between a section's *actual* icon positions.
- `client/src/components/tech-ecosystem/TechConnections.test.tsx` — smoke test.

**Modify:**
- `client/src/components/tech-ecosystem/techEcosystemLayout.ts` — add center-avoiding edge bias to `generateFloatingLayout`, add `pickSectionIcons` for section-relevant icon weighting.
- `client/src/components/tech-ecosystem/techEcosystemLayout.test.ts` — update bounds test for the new edge bias, add tests for `pickSectionIcons`.
- `client/src/components/tech-ecosystem/FloatingTechIcons.tsx` — becomes a thin composition of `FloatingTechIcon` + `TechConnections`, using `pickSectionIcons` instead of a plain shuffle.
- `client/src/components/tech-ecosystem/FloatingGlassPanel.tsx` — add an optional `size: 'label' | 'large'` variant for the Layer-3 foreground shape.
- `client/src/components/tech-ecosystem/FloatingGlassPanel.test.tsx` — add a case for the `large` variant.
- `client/src/styles/index.css` — add an inset highlight + ambient shadow to `.glass-chip`.
- `client/src/components/hero-workstation/AmbientBackground.tsx` — add one `size="large"` `FloatingGlassPanel`.
- `client/src/components/project-build/ProjectsBackground.tsx` — add parallax wrapper + one `size="large"` `FloatingGlassPanel`; add `useRef`/`useReducedMotion`/`useIsCoarsePointer`.
- `client/src/components/about-dna/DnaBackground.tsx` — add parallax wrapper.
- `client/src/components/experience-journey/ExperienceBackground.tsx` — add parallax wrapper (+ new hooks, this file currently has none).
- `client/src/components/tech-universe/TechUniverseBackground.tsx` — add parallax wrapper (reusing its existing `reducedMotion` prop).
- `client/src/components/education-journey/EducationBackground.tsx` — add parallax wrapper (reusing its existing `reducedMotion` prop).
- `client/src/components/learning-architecture/LearningArchBackground.tsx` — add parallax wrapper (reusing its existing `reducedMotion` prop).
- `client/src/components/contact/ContactBackground.tsx` — add parallax wrapper.
- `client/src/components/system-status/SystemStatusRail.tsx` — add thin connector lines between section dots and a "BUILD" label next to the percentage, matching the new mockup.
- `client/src/components/system-status/SystemStatusRail.test.tsx` — add a case asserting "Build" renders.

**Testing note:** same convention as the prior plan — pure logic (`techEcosystemLayout.ts`) gets full TDD, new visual components get one smoke-render test, and the many small `*Background.tsx`/`SystemStatusRail.tsx` edits get a manual verification step instead of a fabricated test, exactly as those files already work.

---

### Task 1: Center-avoiding edge bias in the layout generator

**Files:**
- Modify: `client/src/components/tech-ecosystem/techEcosystemLayout.ts`
- Modify: `client/src/components/tech-ecosystem/techEcosystemLayout.test.ts`

**Interfaces:**
- Changes the *values* `generateFloatingLayout(seed, count)` produces for `leftPercent` (now always in `[4,28]` or `[72,92]`, never the `[29,71]` center band) but not its signature or field names — no consuming file needs a code change for this task.

- [ ] **Step 1: Write the failing test**

Replace the existing `'keeps every field within its declared bounds'` test's `leftPercent` assertions and add a new dedicated test, in `client/src/components/tech-ecosystem/techEcosystemLayout.test.ts`:

```ts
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
```

(The first test is unchanged in content — its `leftPercent` bounds of 4/92 already hold under the new margin-only distribution, since both margins fall within `[4,92]`. Only the second test is new.)

- [ ] **Step 2: Run test to verify it fails**

Run: `cd client && npx vitest run src/components/tech-ecosystem/techEcosystemLayout.test.ts`
Expected: the new `'keeps leftPercent out of the readable center column...'` test FAILS (current implementation spreads `leftPercent` uniformly across `[4,92]`, including the center band).

- [ ] **Step 3: Implement the edge bias**

In `client/src/components/tech-ecosystem/techEcosystemLayout.ts`, add a new helper function (place it near `between`, above `generateFloatingLayout`):

```ts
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
```

Then change `generateFloatingLayout`'s `leftPercent` line from:

```ts
      leftPercent: between(random, 4, 92),
```

to:

```ts
      leftPercent: edgeBiasedPercent(random),
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd client && npx vitest run src/components/tech-ecosystem/techEcosystemLayout.test.ts`
Expected: PASS (all tests, including the new one).

- [ ] **Step 5: Leave uncommitted** — do not run `git add`/`git commit`.

---

### Task 2: Section-relevant icon weighting (`pickSectionIcons`)

**Files:**
- Modify: `client/src/components/tech-ecosystem/techEcosystemLayout.ts`
- Modify: `client/src/components/tech-ecosystem/techEcosystemLayout.test.ts`

**Interfaces:**
- Consumes: `shuffleDeterministic` (already in this file), `TechEcosystemIcon` type from `./techEcosystemIcons` (type-only import — no runtime cycle, since `techEcosystemIcons.ts` does not import from this file).
- Produces: `pickSectionIcons(seed: string, count: number, pool: TechEcosystemIcon[]): TechEcosystemIcon[]` — consumed by Task 4 (`FloatingTechIcons.tsx`).

- [ ] **Step 1: Write the failing test**

Add to `client/src/components/tech-ecosystem/techEcosystemLayout.test.ts` (add the import at the top: `import { pickSectionIcons } from './techEcosystemLayout';` alongside the existing imports, and `import type { TechEcosystemIcon } from './techEcosystemIcons';`):

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd client && npx vitest run src/components/tech-ecosystem/techEcosystemLayout.test.ts`
Expected: FAIL with "pickSectionIcons is not a function" / "does not provide an export named 'pickSectionIcons'".

- [ ] **Step 3: Implement `pickSectionIcons`**

Add to `client/src/components/tech-ecosystem/techEcosystemLayout.ts`, near the top (after imports, before `hashSeed`):

```ts
import type { TechEcosystemIcon } from './techEcosystemIcons';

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
```

And after `shuffleDeterministic`'s definition:

```ts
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd client && npx vitest run src/components/tech-ecosystem/techEcosystemLayout.test.ts`
Expected: PASS (all tests, including the new `pickSectionIcons` suite).

- [ ] **Step 5: Leave uncommitted** — do not run `git add`/`git commit`.

---

### Task 3: `GlassTechCard` + `FloatingTechIcon` extraction, and `.glass-chip` CSS polish

**Files:**
- Create: `client/src/components/tech-ecosystem/GlassTechCard.tsx`
- Create: `client/src/components/tech-ecosystem/FloatingTechIcon.tsx`
- Modify: `client/src/styles/index.css`

**Interfaces:**
- Produces: `GlassTechCard({ children, className?, style? }): JSX.Element`, `FloatingTechIcon({ tech: TechEcosystemIcon, item: FloatingLayoutItem }): JSX.Element` — both consumed by Task 4.
- This task is a pure internal refactor (the visible chip changes from a circle to a rounded-square "card" per the spec's own mockup, and gains a resting inner-highlight/glow) — it does not change `FloatingTechIcons`' external prop API, so no other file changes yet.

- [ ] **Step 1: Create `GlassTechCard.tsx`**

```tsx
// client/src/components/tech-ecosystem/GlassTechCard.tsx
import type { ReactNode, CSSProperties } from 'react';

interface GlassTechCardProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

// The one, reusable glass container every floating technology icon renders
// inside — kept as its own presentational component so the "glass card"
// look (translucent surface, blur, border, soft glow) has exactly one
// definition, per the requested TechnologyBackground/FloatingTechIcon/
// GlassTechCard decomposition. Shape is a rounded square (a "card"), not a
// circle, to match the spec's own glass-card mockup.
export function GlassTechCard({ children, className, style }: GlassTechCardProps) {
  return (
    <div className={`glass-chip flex items-center justify-center rounded-2xl ${className ?? ''}`} style={style}>
      {children}
    </div>
  );
}
```

- [ ] **Step 2: Create `FloatingTechIcon.tsx`**

```tsx
// client/src/components/tech-ecosystem/FloatingTechIcon.tsx
import { motion } from 'framer-motion';
import { GlassTechCard } from './GlassTechCard';
import type { TechEcosystemIcon } from './techEcosystemIcons';
import type { FloatingLayoutItem } from './techEcosystemLayout';

interface FloatingTechIconProps {
  tech: TechEcosystemIcon;
  item: FloatingLayoutItem;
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

export function FloatingTechIcon({ tech, item }: FloatingTechIconProps) {
  const tone = depthTone(item.layer);
  const drift =
    item.driftAxis === 'y'
      ? { y: [-item.driftPx, item.driftPx, -item.driftPx] }
      : { x: [-item.driftPx, item.driftPx, -item.driftPx] };

  return (
    <motion.div
      className="group/tech pointer-events-auto absolute"
      style={{ top: `${item.topPercent}%`, left: `${item.leftPercent}%` }}
      initial={{ scale: item.scale, rotate: 0 }}
      animate={{ ...drift, rotate: [-item.rotateDeg, item.rotateDeg, -item.rotateDeg] }}
      transition={{ duration: item.durationSeconds, delay: item.delaySeconds, repeat: Infinity, ease: 'easeInOut' }}
    >
      <GlassTechCard
        className={`h-9 w-9 ${tone.chip} ${tone.icon} transition-all duration-300 group-hover/tech:border-accent/40 group-hover/tech:text-accent group-hover/tech:shadow-[0_0_16px_rgb(var(--accent)/0.35)] sm:h-10 sm:w-10`}
        style={item.blurPx ? { filter: `blur(${item.blurPx}px)` } : undefined}
      >
        <tech.Icon size={16} aria-hidden="true" />
      </GlassTechCard>
      <span
        data-tech-label
        className="pointer-events-none absolute left-1/2 top-full z-10 mt-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-bg-surface/90 px-2 py-1 font-mono text-[0.6rem] uppercase tracking-wide text-fg-muted opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover/tech:opacity-100"
      >
        {tech.label}
      </span>
    </motion.div>
  );
}
```

- [ ] **Step 3: Polish `.glass-chip` in `client/src/styles/index.css`**

Change the existing rule:

```css
.glass-chip {
  background: rgb(var(--bg-surface) / 0.14);
  border: 1px solid var(--border);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}
```

to add a resting inset highlight (top inner light line) and a soft ambient shadow (currently the chip only gets a shadow on hover, via the `group-hover/tech:shadow-...` class in `FloatingTechIcon.tsx` — this adds one at rest, satisfying the spec's "subtle inner highlight" + "soft shadow" requirements for the glass card at all times, not just on hover):

```css
.glass-chip {
  background: rgb(var(--bg-surface) / 0.14);
  border: 1px solid var(--border);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  box-shadow:
    inset 0 1px 0 rgb(var(--fg) / 0.06),
    0 4px 16px rgb(0 0 0 / 0.18);
}
```

- [ ] **Step 4: Type-check**

Run: `cd client && npx tsc -b --force`
Expected: no errors (these two new files are not imported anywhere yet — Task 4 wires them in).

- [ ] **Step 5: Leave uncommitted** — do not run `git add`/`git commit`.

---

### Task 4: `TechConnections` component + rewire `FloatingTechIcons` to compose it

**Files:**
- Create: `client/src/components/tech-ecosystem/TechConnections.tsx`
- Create: `client/src/components/tech-ecosystem/TechConnections.test.tsx`
- Modify: `client/src/components/tech-ecosystem/FloatingTechIcons.tsx`

**Interfaces:**
- Consumes: `FloatingLayoutItem` type (Task 2's file), `pickSectionIcons` (Task 2), `FloatingTechIcon` (Task 3), `TECH_ECOSYSTEM_ICONS` (existing).
- Produces: `TechConnections({ positions: FloatingLayoutItem[], linkCount?: number, className?: string }): JSX.Element | null`.
- `FloatingTechIcons`' own external prop API (`{ seed, count?, className? }`) is unchanged — every one of its 8 existing call sites across the 8 background files needs no edit for this task. `TechConnections` renders automatically wherever `FloatingTechIcons` already renders, using the exact same layout array (same seed/count) so its lines always land on the real, currently-rendered icon positions — never a second, independently-randomized set of points.

- [ ] **Step 1: Write the failing test**

```tsx
// client/src/components/tech-ecosystem/TechConnections.test.tsx
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { TechConnections } from './TechConnections';
import type { FloatingLayoutItem } from './techEcosystemLayout';

function item(topPercent: number, leftPercent: number): FloatingLayoutItem {
  return {
    topPercent,
    leftPercent,
    layer: 0.5,
    scale: 1,
    blurPx: 0,
    durationSeconds: 10,
    delaySeconds: 0,
    driftAxis: 'y',
    driftPx: 10,
    rotateDeg: 0,
  };
}

describe('TechConnections', () => {
  it('renders one line and one traveling pulse per link, up to linkCount', () => {
    const positions = [item(10, 10), item(50, 50), item(80, 20)];
    const { container } = render(<TechConnections positions={positions} linkCount={2} />);
    expect(container.querySelectorAll('line')).toHaveLength(2);
    expect(container.querySelectorAll('circle')).toHaveLength(2);
  });

  it('renders nothing for fewer than 2 positions', () => {
    const { container } = render(<TechConnections positions={[item(10, 10)]} />);
    expect(container.querySelector('svg')).toBeNull();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd client && npx vitest run src/components/tech-ecosystem/TechConnections.test.tsx`
Expected: FAIL with "Cannot find module './TechConnections'".

- [ ] **Step 3: Implement `TechConnections`**

```tsx
// client/src/components/tech-ecosystem/TechConnections.tsx
import { motion } from 'framer-motion';
import type { FloatingLayoutItem } from './techEcosystemLayout';

interface TechConnectionsProps {
  positions: FloatingLayoutItem[];
  linkCount?: number;
  className?: string;
}

// Abstract, non-literal connections between a couple of a section's own
// floating tech icons — deliberately reuses the exact same `positions` array
// FloatingTechIcons already computed (same seed/count), so lines always land
// on real icon positions rather than a second, independently-randomized set
// of points. Hidden below `md` to keep the smallest viewports uncluttered.
export function TechConnections({ positions, linkCount = 2, className }: TechConnectionsProps) {
  if (positions.length < 2) return null;
  const count = Math.min(linkCount, positions.length - 1);
  const links = Array.from({ length: count }, (_, i) => ({
    from: positions[i]!,
    to: positions[i + 1]!,
  }));

  return (
    <svg
      className={`absolute inset-0 hidden h-full w-full md:block ${className ?? ''}`}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {links.map((link, i) => (
        <line
          key={`link-${i}`}
          x1={link.from.leftPercent}
          y1={link.from.topPercent}
          x2={link.to.leftPercent}
          y2={link.to.topPercent}
          stroke="rgb(var(--accent) / 0.1)"
          strokeWidth={0.12}
        />
      ))}
      {links.map((link, i) => (
        <motion.circle
          key={`pulse-${i}`}
          r={0.6}
          fill="rgb(var(--accent) / 0.9)"
          animate={{
            cx: [link.from.leftPercent, link.to.leftPercent],
            cy: [link.from.topPercent, link.to.topPercent],
            opacity: [0, 1, 1, 0],
          }}
          transition={{ duration: 4 + i * 1.5, repeat: Infinity, ease: 'easeInOut', delay: i * 1.2, repeatDelay: 3 }}
        />
      ))}
    </svg>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd client && npx vitest run src/components/tech-ecosystem/TechConnections.test.tsx`
Expected: PASS (2 tests).

- [ ] **Step 5: Rewrite `FloatingTechIcons.tsx` to compose the extracted pieces**

Replace the entire file:

```tsx
// client/src/components/tech-ecosystem/FloatingTechIcons.tsx
import { pickSectionIcons, generateFloatingLayout } from './techEcosystemLayout';
import { TECH_ECOSYSTEM_ICONS } from './techEcosystemIcons';
import { FloatingTechIcon } from './FloatingTechIcon';
import { TechConnections } from './TechConnections';

interface FloatingTechIconsProps {
  seed: string;
  count?: number;
  className?: string;
}

export function FloatingTechIcons({ seed, count = 6, className }: FloatingTechIconsProps) {
  const icons = pickSectionIcons(seed, count, TECH_ECOSYSTEM_ICONS);
  const layout = generateFloatingLayout(seed, icons.length);

  return (
    <>
      <TechConnections positions={layout} />
      <div className={`absolute inset-0 hidden sm:block ${className ?? ''}`}>
        {icons.map((tech, i) => (
          <FloatingTechIcon key={tech.id} tech={tech} item={layout[i]!} />
        ))}
      </div>
    </>
  );
}
```

- [ ] **Step 6: Run `FloatingTechIcons`' existing test to confirm no regression**

Run: `cd client && npx vitest run src/components/tech-ecosystem/FloatingTechIcons.test.tsx`
Expected: PASS (2 tests, unchanged from before this task — they assert `.glass-chip` count and label stability across remounts, both still true since `GlassTechCard` still applies the `glass-chip` class and `FloatingTechIcon` still renders the `data-tech-label` span).

- [ ] **Step 7: Full client typecheck**

Run: `cd client && npx tsc -b --force`
Expected: no errors.

- [ ] **Step 8: Leave uncommitted** — do not run `git add`/`git commit`.

---

### Task 5: Extend scroll parallax to the remaining 7 background files

**Files:**
- Modify: `client/src/components/about-dna/DnaBackground.tsx`
- Modify: `client/src/components/experience-journey/ExperienceBackground.tsx`
- Modify: `client/src/components/project-build/ProjectsBackground.tsx`
- Modify: `client/src/components/tech-universe/TechUniverseBackground.tsx`
- Modify: `client/src/components/education-journey/EducationBackground.tsx`
- Modify: `client/src/components/learning-architecture/LearningArchBackground.tsx`
- Modify: `client/src/components/contact/ContactBackground.tsx`

**Interfaces:**
- Consumes: `useSectionParallax(ref, { reducedMotion, isCoarsePointer, distance? })` (already exists, built in the prior plan, used only by `AmbientBackground.tsx`/Hero today), `useReducedMotion()`, `useIsCoarsePointer()` (both existing hooks).
- No new interfaces produced. Each file gets the same 3-part change Hero already has: a `parallaxRef`, the hook call, and its `FloatingTechIcons`/`FloatingGlassPanel`/`DeveloperGridNodes` calls wrapped in `<div ref={parallaxRef} className="absolute inset-0">`.

This closes the spec's scroll-parallax requirement for every section (previously Hero-only). Per this plan's Architecture note, true per-icon depth-scaled parallax speed is out of scope (would need many more scroll-linked instances for a performance cost this plan's Global Constraints rule against) — every section gets the same single-speed parallax Hero already has.

- [ ] **Step 1: `DnaBackground.tsx` (About) — already has `isCoarsePointer`, needs `useReducedMotion` + the wrapper**

Add import: `import { useReducedMotion } from '@/hooks/useReducedMotion';` and `import { useSectionParallax } from '@/components/tech-ecosystem/useSectionParallax';`

Add after the existing `const glowRef = useRef<HTMLDivElement>(null);` line:

```ts
  const reducedMotion = useReducedMotion();
  const parallaxRef = useRef<HTMLDivElement>(null);
  useSectionParallax(parallaxRef, { reducedMotion, isCoarsePointer });
```

Change:

```tsx
      <FloatingTechIcons seed="about" count={5} />
      <DeveloperGridNodes seed="about" count={5} />
```

to:

```tsx
      <div ref={parallaxRef} className="absolute inset-0">
        <FloatingTechIcons seed="about" count={5} />
        <DeveloperGridNodes seed="about" count={5} />
      </div>
```

- [ ] **Step 2: `ExperienceBackground.tsx` — currently has no hooks at all, needs both**

Add imports: `import { useRef } from 'react';`, `import { useIsCoarsePointer } from '@/hooks/useIsCoarsePointer';`, `import { useReducedMotion } from '@/hooks/useReducedMotion';`, `import { useSectionParallax } from '@/components/tech-ecosystem/useSectionParallax';`

Change the function body from a bare `return (...)` to:

```tsx
export function ExperienceBackground() {
  const isCoarsePointer = useIsCoarsePointer();
  const reducedMotion = useReducedMotion();
  const parallaxRef = useRef<HTMLDivElement>(null);
  useSectionParallax(parallaxRef, { reducedMotion, isCoarsePointer });

  return (
    // ...existing JSX unchanged up to here...
```

Change:

```tsx
      <FloatingTechIcons seed="experience" count={6} />
      <DeveloperGridNodes seed="experience" count={4} />
```

to:

```tsx
      <div ref={parallaxRef} className="absolute inset-0">
        <FloatingTechIcons seed="experience" count={6} />
        <DeveloperGridNodes seed="experience" count={4} />
      </div>
```

- [ ] **Step 3: `ProjectsBackground.tsx` — same shape as Experience, plus the Task 6 large panel slot**

Add the same 4 imports as Step 2, plus `import { FloatingGlassPanel } from '@/components/tech-ecosystem/FloatingGlassPanel';` is already imported in this file — no change to that line.

Same hook setup as Step 2's `ExperienceBackground` (`isCoarsePointer`, `reducedMotion`, `parallaxRef`, `useSectionParallax` call) at the top of `ProjectsBackground`.

Change:

```tsx
      <FloatingTechIcons seed="projects" count={8} />
      <FloatingGlassPanel seed="projects" count={3} />
      <DeveloperGridNodes seed="projects" count={6} />
```

to:

```tsx
      <div ref={parallaxRef} className="absolute inset-0">
        <FloatingTechIcons seed="projects" count={8} />
        <FloatingGlassPanel seed="projects" count={3} />
        <FloatingGlassPanel seed="projects-fg" count={1} size="large" />
        <DeveloperGridNodes seed="projects" count={6} />
      </div>
```

(The `size="large"` prop is added by Task 6 — if Task 6 has not run yet when this task executes, omit that one line and add it when Task 6 runs; if Task 6 already ran, include it now. Either order is fine since they touch different lines of this same block.)

- [ ] **Step 4: `TechUniverseBackground.tsx` (Skills) — already receives `reducedMotion` as a prop, needs `isCoarsePointer` + the wrapper**

Add imports: `import { useRef } from 'react';`, `import { useIsCoarsePointer } from '@/hooks/useIsCoarsePointer';`, `import { useSectionParallax } from '@/components/tech-ecosystem/useSectionParallax';`

Change:

```tsx
export function TechUniverseBackground({ reducedMotion }: TechUniverseBackgroundProps) {
  return (
```

to:

```tsx
export function TechUniverseBackground({ reducedMotion }: TechUniverseBackgroundProps) {
  const isCoarsePointer = useIsCoarsePointer();
  const parallaxRef = useRef<HTMLDivElement>(null);
  useSectionParallax(parallaxRef, { reducedMotion, isCoarsePointer });

  return (
```

Change:

```tsx
      {!reducedMotion && <DeveloperGridNodes seed="skills" count={3} />}
```

to:

```tsx
      <div ref={parallaxRef} className="absolute inset-0">
        {!reducedMotion && <DeveloperGridNodes seed="skills" count={3} />}
      </div>
```

- [ ] **Step 5: `EducationBackground.tsx` — already receives `reducedMotion` as a prop, needs `isCoarsePointer` + the wrapper**

Add imports: `import { useRef } from 'react';`, `import { useIsCoarsePointer } from '@/hooks/useIsCoarsePointer';`, `import { useSectionParallax } from '@/components/tech-ecosystem/useSectionParallax';`

Change:

```tsx
export function EducationBackground({ reducedMotion }: EducationBackgroundProps) {
  return (
```

to:

```tsx
export function EducationBackground({ reducedMotion }: EducationBackgroundProps) {
  const isCoarsePointer = useIsCoarsePointer();
  const parallaxRef = useRef<HTMLDivElement>(null);
  useSectionParallax(parallaxRef, { reducedMotion, isCoarsePointer });

  return (
```

Change the existing conditional block's wrapper div from a bare `<div>` to the parallax ref (this div already only renders when `!reducedMotion`, which is consistent with the hook's own internal reduced-motion gate):

```tsx
      {!reducedMotion && (
        <div>
          <div className="hidden sm:block">
```

to:

```tsx
      {!reducedMotion && (
        <div ref={parallaxRef} className="absolute inset-0">
          <div className="hidden sm:block">
```

(the rest of that block — the `PARTICLES.map(...)` and the `<FloatingTechIcons .../>` line and the closing `</div>)}` — is unchanged.)

- [ ] **Step 6: `LearningArchBackground.tsx` (Courses) — identical shape to Education**

Same 3 imports as Step 5. Same hook setup. Same change to the conditional block's wrapper `<div>` → `<div ref={parallaxRef} className="absolute inset-0">`.

- [ ] **Step 7: `ContactBackground.tsx` — already has `isCoarsePointer`, needs `useReducedMotion` + the wrapper**

Add imports: `import { useReducedMotion } from '@/hooks/useReducedMotion';`, `import { useSectionParallax } from '@/components/tech-ecosystem/useSectionParallax';`

Add after the existing `const glowRef = useRef<HTMLDivElement>(null);` line:

```ts
  const reducedMotion = useReducedMotion();
  const parallaxRef = useRef<HTMLDivElement>(null);
  useSectionParallax(parallaxRef, { reducedMotion, isCoarsePointer });
```

Change:

```tsx
      <DeveloperGridNodes seed="contact" count={3} />
```

to:

```tsx
      <div ref={parallaxRef} className="absolute inset-0">
        <DeveloperGridNodes seed="contact" count={3} />
      </div>
```

- [ ] **Step 8: Full client typecheck and test suite**

Run: `cd client && npx tsc -b --force && npx vitest run`
Expected: 0 type errors; full suite passes (these are additive hook calls + one wrapping `<div>` per file — no existing test queries a className or DOM structure these changes would break).

- [ ] **Step 9: Leave uncommitted** — do not run `git add`/`git commit`.

---

### Task 6: Layer-3 large foreground glass shape (`FloatingGlassPanel` `size="large"` variant)

**Files:**
- Modify: `client/src/components/tech-ecosystem/FloatingGlassPanel.tsx`
- Modify: `client/src/components/tech-ecosystem/FloatingGlassPanel.test.tsx`
- Modify: `client/src/components/hero-workstation/AmbientBackground.tsx`
- Modify: `client/src/components/project-build/ProjectsBackground.tsx` (only if Task 5's Step 3 has not already added the `size="large"` line — see that step's note)

**Interfaces:**
- Changes: `FloatingGlassPanelProps` gains an optional `size?: 'label' | 'large'` field, defaulting to `'label'` (today's exact existing behavior — every one of the 2 existing call sites, `hero`/`projects`, is unaffected unless it opts in).

- [ ] **Step 1: Write the failing test**

Add to `client/src/components/tech-ecosystem/FloatingGlassPanel.test.tsx`:

```tsx
  it('renders a large, unlabeled foreground shape when size="large"', () => {
    const { container } = render(<FloatingGlassPanel seed="test" count={1} size="large" />);
    const panel = container.querySelector('.glass-panel');
    expect(panel).not.toBeNull();
    expect(panel?.textContent).toBe('');
  });
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd client && npx vitest run src/components/tech-ecosystem/FloatingGlassPanel.test.tsx`
Expected: FAIL — TypeScript error (`size` prop does not exist) or, if TS is lenient here, a runtime assertion failure (the panel still renders its label text).

- [ ] **Step 3: Implement the `size` variant**

Replace `client/src/components/tech-ecosystem/FloatingGlassPanel.tsx` in full:

```tsx
// client/src/components/tech-ecosystem/FloatingGlassPanel.tsx
import { motion } from 'framer-motion';
import { generateFloatingLayout, shuffleDeterministic } from './techEcosystemLayout';

const PANEL_LABELS = ['REACT', 'API', 'DATABASE', 'SPRING BOOT', 'AWS', 'CODE', 'DOCKER', 'GIT'];

interface FloatingGlassPanelProps {
  seed: string;
  count?: number;
  /** 'label' (default): small text chips like "REACT"/"API". 'large': a
   *  bigger, blurrier, lower-opacity unlabeled shape — the spec's Layer-3
   *  "occasional larger blurred glass panel" foreground depth accent. */
  size?: 'label' | 'large';
  className?: string;
}

export function FloatingGlassPanel({ seed, count = 2, size = 'label', className }: FloatingGlassPanelProps) {
  const labels = shuffleDeterministic(PANEL_LABELS, `${seed}-panels`).slice(0, count);
  const layout = generateFloatingLayout(`${seed}-panels`, labels.length);

  return (
    <div className={`absolute inset-0 hidden md:block ${className ?? ''}`}>
      {labels.map((label, i) => {
        const item = layout[i]!;
        const drift =
          item.driftAxis === 'y'
            ? { y: [-item.driftPx, item.driftPx, -item.driftPx] }
            : { x: [-item.driftPx, item.driftPx, -item.driftPx] };

        return (
          <motion.div
            key={label}
            className={
              size === 'large'
                ? 'glass-panel absolute select-none rounded-[2rem] opacity-40 blur-[2px]'
                : 'glass-panel absolute select-none rounded-lg px-3 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.15em] text-fg-muted/50'
            }
            style={{
              top: `${item.topPercent}%`,
              left: `${item.leftPercent}%`,
              ...(size === 'large' ? { width: '14rem', height: '9rem' } : {}),
            }}
            initial={{ scale: 0.85 + item.layer * 0.2 }}
            animate={drift}
            transition={{ duration: item.durationSeconds, delay: item.delaySeconds, repeat: Infinity, ease: 'easeInOut' }}
          >
            {size === 'label' ? label : null}
          </motion.div>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd client && npx vitest run src/components/tech-ecosystem/FloatingGlassPanel.test.tsx`
Expected: PASS (2 tests — the original label-count test plus the new large-variant test).

- [ ] **Step 5: Wire one large panel into Hero**

In `client/src/components/hero-workstation/AmbientBackground.tsx`, change:

```tsx
      <div ref={parallaxRef} className="absolute inset-0">
        <FloatingTechIcons seed="hero" count={7} />
        <FloatingGlassPanel seed="hero" count={2} />
      </div>
```

to:

```tsx
      <div ref={parallaxRef} className="absolute inset-0">
        <FloatingTechIcons seed="hero" count={7} />
        <FloatingGlassPanel seed="hero" count={2} />
        <FloatingGlassPanel seed="hero-fg" count={1} size="large" />
      </div>
```

- [ ] **Step 6: Wire one large panel into Projects (skip if Task 5's Step 3 already added this line)**

Confirm `client/src/components/project-build/ProjectsBackground.tsx` contains `<FloatingGlassPanel seed="projects-fg" count={1} size="large" />` inside its parallax-wrapped block (added either here or in Task 5, whichever ran first — see Task 5 Step 3's note). If it's missing, add it now, in the same place Task 5 Step 3 specifies.

- [ ] **Step 7: Full client typecheck**

Run: `cd client && npx tsc -b --force`
Expected: no errors.

- [ ] **Step 8: Leave uncommitted** — do not run `git add`/`git commit`.

---

### Task 7: `SystemStatusRail` polish — connector lines + "BUILD" label

**Files:**
- Modify: `client/src/components/system-status/SystemStatusRail.tsx`
- Modify: `client/src/components/system-status/SystemStatusRail.test.tsx`

**Interfaces:** none new — purely additive JSX inside the existing component, matching the new spec's mockup (`● HERO / │ / ● ABOUT / ... / BUILD 72%`) more closely. No prop or hook signature changes.

- [ ] **Step 1: Write the failing test**

Add to `client/src/components/system-status/SystemStatusRail.test.tsx`:

```tsx
  it('renders a BUILD label next to the percentage', () => {
    render(<SystemStatusRail />);
    expect(screen.getAllByText('Build').length).toBeGreaterThan(0);
  });
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd client && npx vitest run src/components/system-status/SystemStatusRail.test.tsx`
Expected: FAIL — no "Build" text currently rendered.

- [ ] **Step 3: Add the connector lines and the "Build" label**

In `client/src/components/system-status/SystemStatusRail.tsx`, change the `NAV_ITEMS.map(...)` block from:

```tsx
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
```

to:

```tsx
        <div className="flex flex-col gap-1">
          {NAV_ITEMS.map((item, i) => (
            <div key={item.id}>
              <div className="flex items-center gap-2.5">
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
              {i < NAV_ITEMS.length - 1 && (
                <div className={`ml-[2.5px] h-2 w-px ${i < activeIndex ? 'bg-accent/30' : 'bg-fg-muted/15'}`} />
              )}
            </div>
          ))}
        </div>
```

And change the percentage row from:

```tsx
        <div className="flex items-center gap-2">
          <div className="relative h-1 flex-1 overflow-hidden rounded-full bg-fg-muted/15">
```

to:

```tsx
        <div className="flex items-center gap-2">
          <span className="font-mono text-[0.55rem] uppercase tracking-wide text-fg-muted">Build</span>
          <div className="relative h-1 flex-1 overflow-hidden rounded-full bg-fg-muted/15">
```

(everything else in that row — the fill-bar `div` and the `cardLabelRef` percentage `span` — is unchanged.)

- [ ] **Step 4: Run test to verify it passes**

Run: `cd client && npx vitest run src/components/system-status/SystemStatusRail.test.tsx`
Expected: PASS (3 tests — the 2 pre-existing plus the new "Build" one).

- [ ] **Step 5: Full client typecheck**

Run: `cd client && npx tsc -b --force`
Expected: no errors.

- [ ] **Step 6: Leave uncommitted** — do not run `git add`/`git commit`.

---

### Task 8: End-to-end verification pass

**Files:** none (verification only).

- [ ] **Step 1: Full test suite + type-check**

Run: `cd client && npx tsc -b --force && npx vitest run`
Expected: 0 type errors; every test passes (existing suite + everything added in Tasks 1, 2, 4, 6, 7).

- [ ] **Step 2: Visual check — desktop**

Start `cd client && npm run dev` (and the server, if not already running). Load the site at ≥1440px wide and scroll top to bottom. Confirm:
- No floating tech chip or connection line sits behind the centered text column of any section (Task 1's edge bias).
- Experience's icons noticeably lean Java/Spring Boot/Git/Docker-flavored rather than a random mix (Task 2).
- A couple of very faint lines connect actual icon chips within a section, with an occasional tiny glowing dot traveling along one (Task 4).
- Scrolling through every section (not just Hero) produces the same subtle icon-layer drift Hero already had (Task 5).
- Icon chips are now a rounded-square "card" shape with a faint highlighted top edge, not a plain circle (Task 3).
- Hero and Projects each show one larger, softly blurred glass shape drifting in the background, distinct from the small label chips (Task 6).
- The System Status card shows a thin connector line between each section dot and a "Build" label beside the percentage (Task 7).
- No console errors beyond the pre-existing, unrelated `DeveloperDnaGraph.tsx` circle warning flagged in an earlier session.

- [ ] **Step 3: Visual check — tablet and mobile**

Switch to a ~768px (tablet) and then 375px (mobile) viewport. Confirm: `TechConnections` and the large `FloatingGlassPanel` (both `md:block`-gated) disappear below tablet width as intended; icon counts are already reduced by section (unchanged from the prior plan); no horizontal scrollbar appears at any width; the mobile System Status bar still fills smoothly.

- [ ] **Step 4: Reduced-motion check**

Emulate `prefers-reduced-motion: reduce` (Chrome DevTools → Rendering). Confirm all floating icon/panel/connection-pulse drift and every section's parallax stop, while the System Status percentage still updates as you scroll.

- [ ] **Step 5: Report results; leave everything uncommitted**

Do not run `git add`/`git commit` — the user reviews and commits manually.

---

## Self-Review Notes

- **Spec coverage:** real SVG icons via Simple Icons → already satisfied pre-plan (no task needed). Glass card containers with depth → Task 3 (shape/highlight polish) + pre-existing depth tiers. Organic non-grid placement with a clean center → pre-existing placement + Task 1 (center bias). Per-icon independent animation → pre-existing. Scroll parallax → Task 5 (extended to all sections; per-icon depth-speed explicitly scoped out, see Architecture). Three depth layers → pre-existing (Layers 1/2) + Task 6 (Layer 3). Tech connection lines with a traveling node → Task 4. Glassmorphism scroll progress panel → pre-existing (`SystemStatusRail`) + Task 7 (cosmetic match to the new mockup). Section-aware background → pre-existing density progression + Task 2 (category relevance). Visual style / responsiveness / performance constraints → maintained throughout, no task weakens them.
- **Placeholder scan:** none found — every step has real, complete code or a precise, quoted before/after diff.
- **Type consistency:** `pickSectionIcons`'s signature (Task 2) matches its one call site in the rewritten `FloatingTechIcons.tsx` (Task 4). `TechConnections`' `positions: FloatingLayoutItem[]` prop matches the `layout` array `FloatingTechIcons` already builds via `generateFloatingLayout`. `FloatingGlassPanel`'s new `size` prop defaults to `'label'`, so its 2 pre-existing call sites compile and behave identically without being touched, and its 2 new `size="large"` call sites (Task 6) match the new prop exactly.

## Execution Handoff

Plan complete and saved to `docs/superpowers/plans/2026-09-02-glass-tech-ecosystem-enhancement.md`. Two execution options:

1. **Subagent-Driven (recommended)** — dispatch a fresh subagent per task, review between tasks, fast iteration.
2. **Inline Execution** — execute tasks in this session using executing-plans, batch execution with checkpoints.

Which approach?
