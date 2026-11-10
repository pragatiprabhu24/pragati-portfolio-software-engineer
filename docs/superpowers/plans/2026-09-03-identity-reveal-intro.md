# Identity Reveal Intro Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a cinematic profile-photo reveal to the portfolio's existing initial-load intro, without replacing or rewriting the existing "Pragati Prabhu" letter-converge name animation.

**Architecture:** The existing intro already lives in `client/src/components/LoadingScreen.tsx` (a `fixed inset-0 z-[100]` overlay, shown by `App.tsx`'s `PublicShell` until its `onComplete` fires) wrapping `client/src/components/IntroAnimation/IntroAnimation.tsx` (per-letter fly-in-and-converge, via `AnimatedLetter.tsx`, pure Framer Motion, already does a blur→sharp reveal per letter — exactly the aesthetic this request wants for the photo too). This plan does **not** touch `IntroAnimation.tsx` or `AnimatedLetter.tsx` at all: it adds one new sibling component, `ProfilePhotoReveal.tsx`, and makes `LoadingScreen.tsx` the orchestrator that mounts the photo reveal immediately, then mounts the *existing, unmodified* `IntroAnimation` after a short delay (so the name "emerges around/under the photo" instead of replacing it), then plays a brief scale/fade outro once `IntroAnimation`'s own `onComplete` fires, before finally calling the real `onComplete` prop — exactly the same external contract `PublicShell` already relies on, so `App.tsx` needs zero changes. The photo itself is **not** a new hardcoded asset: this app already has a full profile-photo pipeline (`Profile.profileImageUrl`, admin upload at `/admin/profile`, already consumed by `useProfile()` in `Contact.tsx`'s `DeveloperImagePanel`) — the user chose to upload their real photo through that existing flow, so this plan reads `useProfile().data.profileImageUrl` and gracefully falls back to a monogram (mirroring `DeveloperImagePanel`'s own existing null-photo placeholder pattern) if it hasn't been uploaded yet at load time. The "floating tech ecosystem" background requirement is satisfied by simply making the overlay's backdrop translucent (`bg-bg/90` instead of opaque `bg-bg`) instead of adding new background code — the real Hero section (with its already-rich `AmbientBackground`: particles, grid, floating tech icons, glass panels) mounts underneath the overlay at the same time, so it's already there to show through faintly, exactly matching "keep the background... must remain darker than photo and name."

**Tech Stack:** Same as the existing intro — React 18 + TypeScript, Tailwind, Framer Motion (no GSAP needed here — the existing `IntroAnimation` this plan builds around is pure Framer Motion, so the new pieces stay consistent with it rather than introducing a second animation engine into this one component tree). No new dependencies. Reuses the existing `TECH_ECOSYSTEM_ICONS` pool (built in an earlier plan) for the orbiting technology symbols, and the existing `.glass-panel` CSS utility for the frame.

**Spec:** The feature request is the user's own detailed message (cinematic "Identity Reveal" concept: particles → glass frame forms → photo reveals via digital-scan effect → name emerges → tech icons react → transition into Hero; specific timing targets; glassmorphism frame details; responsive/reduced-motion/performance constraints) — reproduced in full in the conversation that produced this plan.

## Global Constraints

- **Do not modify `IntroAnimation.tsx` or `AnimatedLetter.tsx`** — the existing name animation is explicitly "already good," reuse it unchanged. All new sequencing lives in `LoadingScreen.tsx`.
- **Do not modify `App.tsx`, `PublicShell`, or any portfolio section** (`Hero.tsx`, etc.) — `LoadingScreen`'s external contract (`{ onComplete: () => void }`) is unchanged, so nothing upstream needs to change. The "transition into Hero" is delivered as a scale/fade outro of the whole overlay (Hero mounts underneath in parallel already, per the existing `PublicShell` structure — see Architecture), **not** a literal shared-layout element morphing into a new permanent avatar inside `Hero.tsx`. Adding a persistent photo element to Hero's layout would be a real content/layout change to an existing section, which the user's own instructions (here and in this session's prior requests) have consistently asked to avoid; the outro instead makes the *disappearance* feel continuous rather than abrupt, which is what "do not abruptly remove it" actually requires.
- **No new npm dependencies** — Framer Motion, the existing `TECH_ECOSYSTEM_ICONS` pool, and the existing `.glass-panel` CSS utility are sufficient.
- **Reuse the existing profile-photo pipeline** — read `imageUrl` from `useProfile()` (already used elsewhere: `Hero.tsx`, `Contact.tsx`), never a hardcoded asset path. Handle `null`/not-yet-uploaded exactly like `DeveloperImagePanel.tsx` already does (a labeled placeholder, not a broken image or a crash).
- **Preload the image before animating it sharp** — gate the blur→sharp reveal on the browser actually having decoded the photo (a new `useImagePreload` hook), so a slow network can never show a half-loaded or broken image mid-animation ("the animation doesn't flash," "the photo does not distort").
- **Respect `prefers-reduced-motion`** — the existing `useReducedMotion` hook, already consumed by `IntroAnimation.tsx` itself. Two things need EXPLICIT gating (not automatic): Framer Motion's app-wide `MotionConfig reducedMotion="user"` only auto-suppresses a fixed set of "positional" keys (`x`/`y`/`rotate`/`scale`/`width`/`height`/etc.) — it does **not** cover `filter` (the blur-to-sharp effect) or arbitrary CSS animations, so the blur keyframe and every decorative flourish (scanning ring, light sweep, orbiting icons) must be explicitly skipped under reduced motion, using a simple opacity/scale-only fallback instead.
- **GPU-cheap only** — `transform`/`opacity`/`filter` exclusively; no layout-triggering properties.
- **Responsive** — smaller glass frame and fewer orbiting icons on mobile via existing Tailwind breakpoint conventions (`hidden sm:flex` on alternating icons, smaller frame sizing at the base breakpoint), matching how every other decorative layer in this codebase already reduces itself for small screens.
- **Do NOT commit** — the user will review and commit manually. Every task ends with "leave uncommitted," never `git add`/`git commit`.
- **Follow existing conventions** — `@/` path alias, named exports, no default exports, no barrel files.

---

## File Structure

**Create:**
- `client/src/components/IntroAnimation/introTiming.ts` — shared phase-timing constants for the new sequence (pure data + one lookup function).
- `client/src/components/IntroAnimation/introTiming.test.ts` — unit tests.
- `client/src/hooks/useImagePreload.ts` — preloads an image URL off-DOM, returns `'idle' | 'loading' | 'loaded' | 'error'`.
- `client/src/hooks/useImagePreload.test.ts` — unit tests.
- `client/src/components/IntroAnimation/orbitLayout.ts` — pure function computing evenly-spaced points around a circle (for the orbiting tech icons).
- `client/src/components/IntroAnimation/orbitLayout.test.ts` — unit tests.
- `client/src/components/IntroAnimation/ProfilePhotoReveal.tsx` — the glass-framed photo reveal (scanning ring, blur→sharp photo or monogram fallback, light sweep, status label, orbiting tech icons).
- `client/src/components/IntroAnimation/ProfilePhotoReveal.test.tsx` — smoke test.

**Modify:**
- `client/src/components/LoadingScreen.tsx` — becomes the sequencing orchestrator: fetches the profile, renders `ProfilePhotoReveal` immediately, mounts the existing `IntroAnimation` after `introTiming`'s `nameStartDelayMs`, plays a scale/fade outro once `IntroAnimation.onComplete` fires, then calls the real `onComplete`. Backdrop changes from opaque `bg-bg` to translucent `bg-bg/90 backdrop-blur-sm` so Hero's existing background shows through faintly underneath.

**Testing note:** matching this codebase's established convention — the three pure-logic modules (`introTiming`, `useImagePreload`, `orbitLayout`) get full TDD; `ProfilePhotoReveal` gets one smoke-render test; `LoadingScreen`'s edit gets a manual verification step instead of a fabricated test, exactly like the untested `IntroAnimation.tsx`/`AnimatedLetter.tsx` it sits beside (neither has ever had a test file in this codebase).

---

### Task 1: `introTiming.ts` — shared phase timing

**Files:**
- Create: `client/src/components/IntroAnimation/introTiming.ts`
- Test: `client/src/components/IntroAnimation/introTiming.test.ts`

**Interfaces:**
- Produces: `interface IntroTiming { frameFormMs: number; photoRevealMs: number; nameStartDelayMs: number; outroMs: number }`, `FULL_MOTION_TIMING: IntroTiming`, `REDUCED_MOTION_TIMING: IntroTiming`, `getIntroTiming(reducedMotion: boolean): IntroTiming` — consumed by Tasks 4 and 5.

Deliberately does **not** duplicate `IntroAnimation.tsx`'s own internal timing constants (its ~2.05s letter-formation span, its glow-hold): `LoadingScreen` (Task 5) reacts to `IntroAnimation`'s own `onComplete` callback instead of computing a parallel total, so there is nothing to keep in sync and no risk of the two drifting apart.

- [ ] **Step 1: Write the failing test**

```ts
// client/src/components/IntroAnimation/introTiming.test.ts
import { describe, it, expect } from 'vitest';
import { getIntroTiming, FULL_MOTION_TIMING, REDUCED_MOTION_TIMING } from './introTiming';

describe('getIntroTiming', () => {
  it('returns the full-motion timing when reducedMotion is false', () => {
    expect(getIntroTiming(false)).toBe(FULL_MOTION_TIMING);
  });

  it('returns the reduced-motion timing when reducedMotion is true', () => {
    expect(getIntroTiming(true)).toBe(REDUCED_MOTION_TIMING);
  });

  it('reduced-motion timing is meaningfully shorter on every phase', () => {
    expect(REDUCED_MOTION_TIMING.frameFormMs).toBeLessThan(FULL_MOTION_TIMING.frameFormMs);
    expect(REDUCED_MOTION_TIMING.photoRevealMs).toBeLessThan(FULL_MOTION_TIMING.photoRevealMs);
    expect(REDUCED_MOTION_TIMING.nameStartDelayMs).toBeLessThan(FULL_MOTION_TIMING.nameStartDelayMs);
    expect(REDUCED_MOTION_TIMING.outroMs).toBeLessThan(FULL_MOTION_TIMING.outroMs);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd client && npx vitest run src/components/IntroAnimation/introTiming.test.ts`
Expected: FAIL with "Cannot find module './introTiming'"

- [ ] **Step 3: Write the implementation**

```ts
// client/src/components/IntroAnimation/introTiming.ts

// Every NEW phase this plan adds (photo frame forming/revealing, when to
// bring in the existing name animation, the outro before the intro closes).
// Deliberately does NOT duplicate IntroAnimation.tsx's own internal timing —
// LoadingScreen reacts to that component's own onComplete callback instead
// of computing a parallel total, so the two can never drift out of sync.
export interface IntroTiming {
  /** Glass frame assembles, scanning ring starts. */
  frameFormMs: number;
  /** Photo blur-to-sharp reveal duration, once the frame has formed. */
  photoRevealMs: number;
  /** When to mount the existing (unmodified) name animation, from t=0. */
  nameStartDelayMs: number;
  /** Final photo-settles-and-fades outro, after the name animation completes. */
  outroMs: number;
}

export const FULL_MOTION_TIMING: IntroTiming = {
  frameFormMs: 500,
  photoRevealMs: 700,
  nameStartDelayMs: 900,
  outroMs: 450,
};

export const REDUCED_MOTION_TIMING: IntroTiming = {
  frameFormMs: 0,
  photoRevealMs: 150,
  nameStartDelayMs: 150,
  outroMs: 150,
};

export function getIntroTiming(reducedMotion: boolean): IntroTiming {
  return reducedMotion ? REDUCED_MOTION_TIMING : FULL_MOTION_TIMING;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd client && npx vitest run src/components/IntroAnimation/introTiming.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 5: Leave uncommitted** — do not run `git add`/`git commit`.

---

### Task 2: `useImagePreload` hook

**Files:**
- Create: `client/src/hooks/useImagePreload.ts`
- Test: `client/src/hooks/useImagePreload.test.ts`

**Interfaces:**
- Produces: `type ImagePreloadStatus = 'idle' | 'loading' | 'loaded' | 'error'`, `useImagePreload(url: string | null | undefined): ImagePreloadStatus` — consumed by Task 4.

- [ ] **Step 1: Write the failing test**

```ts
// client/src/hooks/useImagePreload.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useImagePreload } from './useImagePreload';

describe('useImagePreload', () => {
  let originalImage: typeof Image;

  beforeEach(() => {
    originalImage = global.Image;
  });

  afterEach(() => {
    global.Image = originalImage;
  });

  it('returns idle for a null url', () => {
    const { result } = renderHook(() => useImagePreload(null));
    expect(result.current).toBe('idle');
  });

  it('resolves to loaded when the image loads successfully', async () => {
    class FakeImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_value: string) {
        setTimeout(() => this.onload?.(), 0);
      }
    }
    // @ts-expect-error test stub replacing the global Image constructor
    global.Image = FakeImage;

    const { result } = renderHook(() => useImagePreload('https://example.com/photo.jpg'));
    expect(result.current).toBe('loading');
    await waitFor(() => expect(result.current).toBe('loaded'));
  });

  it('resolves to error when the image fails to load', async () => {
    class FakeImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_value: string) {
        setTimeout(() => this.onerror?.(), 0);
      }
    }
    // @ts-expect-error test stub replacing the global Image constructor
    global.Image = FakeImage;

    const { result } = renderHook(() => useImagePreload('https://example.com/broken.jpg'));
    await waitFor(() => expect(result.current).toBe('error'));
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd client && npx vitest run src/hooks/useImagePreload.test.ts`
Expected: FAIL with "Cannot find module './useImagePreload'"

- [ ] **Step 3: Write the implementation**

```ts
// client/src/hooks/useImagePreload.ts
import { useEffect, useState } from 'react';

export type ImagePreloadStatus = 'idle' | 'loading' | 'loaded' | 'error';

// Preloads an image URL off-DOM so a reveal animation (blur -> sharp, a scan
// line, etc.) can gate itself on the browser actually having the pixels,
// rather than animating against a still-downloading or broken <img>.
export function useImagePreload(url: string | null | undefined): ImagePreloadStatus {
  const [status, setStatus] = useState<ImagePreloadStatus>(url ? 'loading' : 'idle');

  useEffect(() => {
    if (!url) {
      setStatus('idle');
      return;
    }
    setStatus('loading');
    const image = new Image();
    let cancelled = false;
    image.onload = () => {
      if (!cancelled) setStatus('loaded');
    };
    image.onerror = () => {
      if (!cancelled) setStatus('error');
    };
    image.src = url;
    return () => {
      cancelled = true;
    };
  }, [url]);

  return status;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd client && npx vitest run src/hooks/useImagePreload.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 5: Leave uncommitted** — do not run `git add`/`git commit`.

---

### Task 3: `orbitLayout.ts` — evenly-spaced circular positions

**Files:**
- Create: `client/src/components/IntroAnimation/orbitLayout.ts`
- Test: `client/src/components/IntroAnimation/orbitLayout.test.ts`

**Interfaces:**
- Produces: `interface OrbitPoint { xPercent: number; yPercent: number; angleDeg: number }`, `computeOrbitPositions(count: number, radiusPercent: number): OrbitPoint[]` — consumed by Task 4. `xPercent`/`yPercent` are offsets *from center* (e.g. `-62..62` for `radiusPercent=62`), not absolute positions — the caller adds `50` to place them within a `%`-based `left`/`top` on a real-sized box (see Task 4's note on why this matters).

- [ ] **Step 1: Write the failing test**

```ts
// client/src/components/IntroAnimation/orbitLayout.test.ts
import { describe, it, expect } from 'vitest';
import { computeOrbitPositions } from './orbitLayout';

describe('computeOrbitPositions', () => {
  it('returns exactly `count` points', () => {
    expect(computeOrbitPositions(6, 60)).toHaveLength(6);
  });

  it('returns an empty array for a zero or negative count', () => {
    expect(computeOrbitPositions(0, 60)).toEqual([]);
    expect(computeOrbitPositions(-2, 60)).toEqual([]);
  });

  it('starts the first point at the top of the circle', () => {
    const [first] = computeOrbitPositions(4, 50);
    expect(first!.xPercent).toBeCloseTo(0, 5);
    expect(first!.yPercent).toBeCloseTo(-50, 5);
  });

  it('spaces points evenly around the circle', () => {
    const points = computeOrbitPositions(4, 50);
    expect(points.map((p) => p.angleDeg)).toEqual([-90, 0, 90, 180]);
  });

  it('keeps every point at the same distance from center (the given radius)', () => {
    for (const point of computeOrbitPositions(7, 40)) {
      const distance = Math.hypot(point.xPercent, point.yPercent);
      expect(distance).toBeCloseTo(40, 5);
    }
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd client && npx vitest run src/components/IntroAnimation/orbitLayout.test.ts`
Expected: FAIL with "Cannot find module './orbitLayout'"

- [ ] **Step 3: Write the implementation**

```ts
// client/src/components/IntroAnimation/orbitLayout.ts
export interface OrbitPoint {
  /** Offset from center, as a percentage of the container's own box (add 50 for an absolute `left`/`top` percentage). */
  xPercent: number;
  yPercent: number;
  angleDeg: number;
}

// Evenly distributes `count` points around a circle of the given radius,
// starting from the top (12 o'clock) and going clockwise — so the first
// icon always lands straight above the photo regardless of count, keeping
// the composition deliberate rather than randomly spun.
export function computeOrbitPositions(count: number, radiusPercent: number): OrbitPoint[] {
  if (count <= 0) return [];
  return Array.from({ length: count }, (_, i) => {
    const angleDeg = (360 / count) * i - 90;
    const angleRad = (angleDeg * Math.PI) / 180;
    return {
      xPercent: Math.cos(angleRad) * radiusPercent,
      yPercent: Math.sin(angleRad) * radiusPercent,
      angleDeg,
    };
  });
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd client && npx vitest run src/components/IntroAnimation/orbitLayout.test.ts`
Expected: PASS (5 tests).

- [ ] **Step 5: Leave uncommitted** — do not run `git add`/`git commit`.

---

### Task 4: `ProfilePhotoReveal` component

**Files:**
- Create: `client/src/components/IntroAnimation/ProfilePhotoReveal.tsx`
- Test: `client/src/components/IntroAnimation/ProfilePhotoReveal.test.tsx`

**Interfaces:**
- Consumes: `getIntroTiming` (Task 1), `useImagePreload` (Task 2), `computeOrbitPositions` (Task 3), `TECH_ECOSYSTEM_ICONS` (existing, from `@/components/tech-ecosystem/techEcosystemIcons`), `.glass-panel` CSS (existing).
- Produces: `ProfilePhotoReveal({ name: string; imageUrl: string | null | undefined; reducedMotion: boolean }): JSX.Element` — consumed by Task 5.

**A layout detail that matters — read before implementing:** the orbiting icons must be positioned as percentages of a box with *real* dimensions (the glass frame `<div>`, sized `h-24 w-24 sm:h-32 sm:w-32 lg:h-40 lg:w-40`), not a `h-0 w-0` point element. A zero-sized `position: absolute` ancestor makes *any* percentage `left`/`top` on its children resolve to zero (percentage-of-zero), which would silently collapse every orbit icon to the frame's center. Keep the orbit-icons wrapper as `className="absolute inset-0"` — a direct, really-sized sibling inside the frame `<div>`, not nested inside the frame's inner `overflow-hidden` photo mask (so the icons aren't clipped when they sit outside the visible circle).

- [ ] **Step 1: Write the failing test**

```tsx
// client/src/components/IntroAnimation/ProfilePhotoReveal.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProfilePhotoReveal } from './ProfilePhotoReveal';

describe('ProfilePhotoReveal', () => {
  it('renders a monogram placeholder and the initializing status when no image is provided', () => {
    render(<ProfilePhotoReveal name="Pragati Prabhu" imageUrl={null} reducedMotion={false} />);
    expect(screen.getByText('PP')).toBeInTheDocument();
    expect(screen.getByText('INITIALIZING...')).toBeInTheDocument();
  });

  it('renders the glass frame without crashing when reduced motion is on', () => {
    const { container } = render(<ProfilePhotoReveal name="Pragati Prabhu" imageUrl={null} reducedMotion={true} />);
    expect(container.querySelector('.glass-panel')).not.toBeNull();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd client && npx vitest run src/components/IntroAnimation/ProfilePhotoReveal.test.tsx`
Expected: FAIL with "Cannot find module './ProfilePhotoReveal'"

- [ ] **Step 3: Write the implementation**

```tsx
// client/src/components/IntroAnimation/ProfilePhotoReveal.tsx
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useImagePreload } from '@/hooks/useImagePreload';
import { computeOrbitPositions } from './orbitLayout';
import { getIntroTiming } from './introTiming';
import { TECH_ECOSYSTEM_ICONS } from '@/components/tech-ecosystem/techEcosystemIcons';

interface ProfilePhotoRevealProps {
  name: string;
  imageUrl: string | null | undefined;
  reducedMotion: boolean;
}

// A curated subset of the existing tech-icon pool, in the order the user
// asked for — these orbit the photo briefly as part of the identity reveal,
// never as a skills list (that already exists in the Skills section).
const ORBIT_ICON_IDS = ['react', 'typescript', 'java', 'spring-boot', 'postgresql', 'aws', 'docker', 'git'];
const ORBIT_ICONS = ORBIT_ICON_IDS.map((id) => TECH_ECOSYSTEM_ICONS.find((icon) => icon.id === id)).filter(
  (icon): icon is (typeof TECH_ECOSYSTEM_ICONS)[number] => icon !== undefined,
);

type Phase = 'forming' | 'revealing' | 'settled';

const STATUS_LABELS: Record<Phase, string> = {
  forming: 'INITIALIZING...',
  revealing: 'IDENTITY VERIFIED',
  settled: '',
};

function initials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0] ?? '')
    .join('')
    .toUpperCase();
}

export function ProfilePhotoReveal({ name, imageUrl, reducedMotion }: ProfilePhotoRevealProps) {
  const timing = getIntroTiming(reducedMotion);
  const imageStatus = useImagePreload(imageUrl);
  const [phase, setPhase] = useState<Phase>('forming');

  useEffect(() => {
    const revealTimer = setTimeout(() => setPhase('revealing'), timing.frameFormMs);
    const settleTimer = setTimeout(() => setPhase('settled'), timing.frameFormMs + timing.photoRevealMs);
    return () => {
      clearTimeout(revealTimer);
      clearTimeout(settleTimer);
    };
  }, [timing.frameFormMs, timing.photoRevealMs]);

  // Only show the real photo once BOTH the frame has finished forming AND
  // the browser has actually finished decoding it — a slow network simply
  // keeps the monogram a little longer instead of ever showing a broken or
  // half-loaded image.
  const showPhoto = imageStatus === 'loaded' && phase !== 'forming';
  const orbitPositions = computeOrbitPositions(ORBIT_ICONS.length, 62);

  return (
    <div className="relative flex flex-col items-center gap-4">
      {/* The glass frame — a real, sized box (never a zero-size point), so
          the scanning ring's inset and the orbit icons' percentage
          positions below both resolve against real dimensions. */}
      <div className="relative h-24 w-24 sm:h-32 sm:w-32 lg:h-40 lg:w-40">
        {/* Outer glass ring. */}
        <div className="glass-panel absolute inset-0 rounded-full" aria-hidden="true" />

        {/* Scanning ring — a rotating conic sweep, forming/revealing phases only. */}
        {!reducedMotion && phase !== 'settled' && (
          <motion.div
            aria-hidden="true"
            className="absolute -inset-1 rounded-full"
            style={{
              background: 'conic-gradient(from 0deg, transparent 0%, rgb(var(--accent) / 0.7) 8%, transparent 20%)',
            }}
            animate={{ rotate: 360 }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
          />
        )}

        {/* Inner circular mask holding the photo/monogram — the only element
            with overflow-hidden, so the orbit icons below (a sibling, not a
            child of this) are free to sit just outside the frame's edge. */}
        <div className="relative h-[88%] w-[88%] overflow-hidden rounded-full border border-border shadow-2xl">
          {showPhoto && imageUrl ? (
            <motion.img
              src={imageUrl}
              alt={name}
              initial={
                reducedMotion ? { opacity: 0, scale: 0.95 } : { opacity: 0, scale: 0.75, filter: 'blur(15px)' }
              }
              animate={reducedMotion ? { opacity: 1, scale: 1 } : { opacity: 1, scale: 1, filter: 'blur(0px)' }}
              transition={{ duration: reducedMotion ? 0.2 : timing.photoRevealMs / 1000, ease: [0.16, 1, 0.3, 1] }}
              className="h-full w-full object-cover"
            />
          ) : (
            // Mirrors DeveloperImagePanel's own null-photo placeholder —
            // swaps automatically once a real photo is uploaded via
            // /admin/profile (profileImageUrl becomes non-null).
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-bg-surface via-bg to-bg-surface">
              <span className="font-heading text-2xl font-semibold text-fg/20 sm:text-3xl" aria-hidden="true">
                {initials(name)}
              </span>
            </div>
          )}

          {/* Light sweep across the photo. */}
          {!reducedMotion && phase === 'revealing' && (
            <motion.div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background: 'linear-gradient(115deg, transparent 35%, rgb(255 255 255 / 0.25) 50%, transparent 65%)',
              }}
              initial={{ x: '-120%' }}
              animate={{ x: '120%' }}
              transition={{ duration: 0.9, ease: 'easeInOut' }}
            />
          )}
        </div>

        {/* Orbiting technology icons — see the file-level note above on why
            this must be a real-sized sibling, not a zero-size point.
            Alternating icons hide below `sm` for the mobile "fewer icons"
            requirement. */}
        {!reducedMotion && phase !== 'settled' && (
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            {ORBIT_ICONS.map((icon, i) => {
              const point = orbitPositions[i];
              if (!point) return null;
              return (
                <motion.div
                  key={icon.id}
                  className={`absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-bg-surface/60 text-fg-muted/70 backdrop-blur-sm sm:h-7 sm:w-7 ${
                    i % 2 === 1 ? 'hidden sm:flex' : 'flex'
                  }`}
                  style={{ left: `${50 + point.xPercent}%`, top: `${50 + point.yPercent}%` }}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: phase === 'revealing' ? 1 : 0, scale: 1, rotate: [0, 6, -6, 0] }}
                  transition={{
                    opacity: { duration: 0.4 },
                    rotate: { duration: 3, repeat: Infinity, ease: 'easeInOut', delay: i * 0.2 },
                  }}
                >
                  <icon.Icon size={12} aria-hidden="true" />
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Tiny status label. */}
      <p className="h-4 font-mono text-[0.6rem] uppercase tracking-[0.25em] text-fg-muted/70" aria-live="polite">
        {STATUS_LABELS[phase]}
      </p>
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd client && npx vitest run src/components/IntroAnimation/ProfilePhotoReveal.test.tsx`
Expected: PASS (2 tests).

- [ ] **Step 5: Type-check**

Run: `cd client && npx tsc -b --force`
Expected: no errors (`ProfilePhotoReveal` is not imported anywhere yet — Task 5 wires it in).

- [ ] **Step 6: Leave uncommitted** — do not run `git add`/`git commit`.

---

### Task 5: Rewire `LoadingScreen.tsx` as the sequencing orchestrator

**Files:**
- Modify: `client/src/components/LoadingScreen.tsx`

**Interfaces:**
- Consumes: `ProfilePhotoReveal` (Task 4), `getIntroTiming` (Task 1), the existing, unmodified `IntroAnimation` (`@/components/IntroAnimation/IntroAnimation`), the existing `useProfile` (`@/api/profile`) and `useReducedMotion` (`@/hooks/useReducedMotion`) hooks.
- `LoadingScreen`'s own external prop (`{ onComplete: () => void }`) is unchanged — `App.tsx`'s `PublicShell` needs no edit.

- [ ] **Step 1: Replace the file's full content**

Current content (for reference — this is what's being replaced):

```tsx
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IntroAnimation } from '@/components/IntroAnimation/IntroAnimation';

interface LoadingScreenProps {
  onComplete: () => void;
}

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [visible, setVisible] = useState(true);

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {visible && (
        <motion.div
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-bg"
        >
          <IntroAnimation onComplete={() => setVisible(false)} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

Replace it with:

```tsx
// client/src/components/LoadingScreen.tsx
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useProfile } from '@/api/profile';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { IntroAnimation } from '@/components/IntroAnimation/IntroAnimation';
import { ProfilePhotoReveal } from '@/components/IntroAnimation/ProfilePhotoReveal';
import { getIntroTiming } from '@/components/IntroAnimation/introTiming';

interface LoadingScreenProps {
  onComplete: () => void;
}

// Orchestrates the "identity reveal" sequence: the photo reveal starts
// immediately; the existing (unmodified) name animation mounts fresh after
// a short delay so the name emerges under/around the photo rather than
// replacing it; once that animation's own onComplete fires, a brief
// scale/fade outro plays before the overlay itself unmounts. Hero (with its
// own already-rich background) mounts underneath this overlay the whole
// time — see the backdrop's translucency below.
export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [visible, setVisible] = useState(true);
  const [showName, setShowName] = useState(false);
  const [outro, setOutro] = useState(false);
  const { data: profile } = useProfile();
  const reducedMotion = useReducedMotion();
  const timing = getIntroTiming(reducedMotion);
  const name = profile?.name ?? 'Pragati Prabhu';

  useEffect(() => {
    const nameTimer = setTimeout(() => setShowName(true), timing.nameStartDelayMs);
    return () => clearTimeout(nameTimer);
  }, [timing.nameStartDelayMs]);

  function handleNameComplete() {
    setOutro(true);
    setTimeout(() => setVisible(false), timing.outroMs);
  }

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {visible && (
        <motion.div
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-bg/90 backdrop-blur-sm"
        >
          <motion.div
            animate={outro ? { scale: 0.85, opacity: 0 } : { scale: 1, opacity: 1 }}
            transition={{ duration: timing.outroMs / 1000, ease: [0.4, 0, 0.2, 1] }}
            className="flex flex-col items-center gap-6 px-6"
          >
            <ProfilePhotoReveal name={name} imageUrl={profile?.profileImageUrl} reducedMotion={reducedMotion} />
            {showName && <IntroAnimation onComplete={handleNameComplete} />}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

- [ ] **Step 2: Full client typecheck**

Run: `cd client && npx tsc -b --force`
Expected: no errors.

- [ ] **Step 3: Full test suite**

Run: `cd client && npx vitest run`
Expected: all pass, including `src/App.test.tsx` (which renders the full app shell through `LoadingScreen` — confirm it still passes with the new sequencing; it does not assert on `LoadingScreen`'s internals, only that the app shell renders without crashing).

- [ ] **Step 4: Manual verification**

Run `cd client && npm run dev` (and the server, if not already running). Load the site fresh (hard refresh) and confirm: the glass photo frame appears first (with a monogram if no photo is uploaded yet, or the real photo if one has been uploaded via `/admin/profile`), the scanning ring and orbit icons play briefly, the name animation then plays underneath/around it exactly as it did before this change, and the whole thing scales down and fades before the real portfolio (Hero) appears. Confirm no flash of unstyled content, no layout shift, and that refreshing the page repeats the sequence identically. Then emulate `prefers-reduced-motion: reduce` and confirm a fast, simple fade/scale plays instead (no scanning ring, no orbit icons, no blur).

- [ ] **Step 5: Leave uncommitted** — do not run `git add`/`git commit`.

---

### Task 6: End-to-end verification pass

**Files:** none (verification only).

- [ ] **Step 1: Full test suite + type-check**

Run: `cd client && npx tsc -b --force && npx vitest run`
Expected: 0 type errors; every test passes (existing suite + everything added in Tasks 1–4).

- [ ] **Step 2: Visual check — desktop, with and without a photo uploaded**

With the dev server running, check both states: (a) no photo uploaded yet (`profileImageUrl` still `null`) — confirm the monogram placeholder animates in cleanly inside the glass frame, looking intentional rather than broken; (b) after uploading a real photo via `/admin/profile` — confirm the blur→sharp reveal plays against the real image, the image is not distorted or stretched (`object-cover` on a square frame), and the light sweep/scanning ring/orbit icons all render at the expected size and position (not collapsed to the center — the layout-detail note in Task 4 is the thing to check here specifically).

- [ ] **Step 3: Visual check — tablet and mobile**

Switch to ~768px and 375px viewports. Confirm the glass frame shrinks per its responsive classes, half the orbit icons disappear below `sm`, there is no horizontal overflow, and the sequence still completes promptly (no perceptible added delay to reaching the real portfolio).

- [ ] **Step 4: Reduced-motion check**

Emulate `prefers-reduced-motion: reduce` (Chrome DevTools → Rendering). Reload. Confirm: no blur filter on the photo, no scanning ring, no orbit icons, no light sweep — just a fast opacity/scale fade for both the photo and the outro, and the existing name animation's own reduced-motion path (already built) is unaffected.

- [ ] **Step 5: Refresh / repeatability check**

Hard-refresh the page 2–3 times in a row. Confirm the sequence plays identically each time (no stale state from a prior run, no console errors), and that the browser back/forward cache doesn't leave the overlay stuck.

- [ ] **Step 6: Report results; leave everything uncommitted**

Do not run `git add`/`git commit` — the user reviews and commits manually.

---

## Self-Review Notes

- **Spec coverage:** cinematic sequence (particles→frame→photo→name→tech→transition) → Tasks 1, 4, 5 (particles satisfied by the existing Hero background showing through the translucent backdrop, per the Architecture note — not a new particle system). Photo effects (opacity/scale/blur keyframes, glass reflection via `.glass-panel`, edge glow via the scanning ring, light sweep, depth via layered rings) → Task 4. Digital-scan reveal with a status label → Task 4's `Phase`/`STATUS_LABELS`. Name animation reused/improved → explicitly NOT touched, reused as-is per Global Constraints (it already does the per-letter directional-origin thing requested). Technology connection (8 named icons, subtle, briefly shown) → Task 4's `ORBIT_ICON_IDS`, reusing the existing icon pool. Glassmorphism/2-3 layers → Task 4's outer glass ring + scanning ring + inner photo mask. Background kept futuristic/darker → Task 5's translucent backdrop. Transition to Hero as one continuous animation → Task 5's outro scale/fade (with the shared-layout-morph scope reduction disclosed in Global Constraints). Loading status label → Task 4. Timing → Task 1 (with the honest trade-off disclosed: the existing, intentionally-unmodified name animation's own ~2.05s internal span means the full sequence lands a little past the spec's 3.0s target, not exactly on it). Responsive → Task 4's breakpoint classes. Performance/reduced-motion → Global Constraints, enforced per-task (explicit `filter`/decorative-flourish gating, since `MotionConfig`'s auto-suppression doesn't cover `filter`).
- **Placeholder scan:** none found — every step has real, complete code.
- **Type consistency:** `IntroTiming` (Task 1) fields match exactly what `ProfilePhotoReveal` (Task 4) and `LoadingScreen` (Task 5) read (`frameFormMs`, `photoRevealMs`, `nameStartDelayMs`, `outroMs`). `useImagePreload`'s return type (Task 2) matches how Task 4 branches on it (`'loaded'` check). `computeOrbitPositions`'s `OrbitPoint` (Task 3) fields (`xPercent`, `yPercent`) match exactly how Task 4 consumes them (`50 + point.xPercent`).

## Execution Handoff

Plan complete and saved to `docs/superpowers/plans/2026-09-03-identity-reveal-intro.md`. Two execution options:

1. **Subagent-Driven (recommended)** — dispatch a fresh subagent per task, review between tasks, fast iteration.
2. **Inline Execution** — execute tasks in this session using executing-plans, batch execution with checkpoints.

Which approach?
