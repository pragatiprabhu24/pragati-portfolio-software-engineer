import { describe, it, expect, vi, afterEach } from 'vitest';
import { shouldEnableCursor } from './shouldEnableCursor';

describe('shouldEnableCursor', () => {
  afterEach(() => vi.restoreAllMocks());

  it('returns false on a coarse-pointer (touch) device', () => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('coarse'),
      media: query,
    }));
    expect(shouldEnableCursor()).toBe(false);
  });

  it('returns true on a fine-pointer (mouse) device', () => {
    window.matchMedia = vi.fn().mockImplementation(() => ({ matches: false, media: '' }));
    expect(shouldEnableCursor()).toBe(true);
  });
});
