import { describe, it, expect } from 'vitest';
import { getFontStack } from './fonts';

describe('getFontStack', () => {
  it('returns the Sora stack for "sora"', () => {
    const result = getFontStack('sora');
    expect(result.family).toContain('Sora');
  });

  it('maps "clash-display" to a real installed display face (Unbounded)', () => {
    const result = getFontStack('clash-display');
    expect(result.family).toContain('Unbounded');
  });

  it('returns a fallback stack that always includes a generic family', () => {
    const result = getFontStack('inter');
    expect(result.family).toMatch(/sans-serif|monospace/);
  });
});
