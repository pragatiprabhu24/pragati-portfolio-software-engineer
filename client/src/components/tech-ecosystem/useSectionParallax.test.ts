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
