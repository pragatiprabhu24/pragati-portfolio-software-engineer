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
