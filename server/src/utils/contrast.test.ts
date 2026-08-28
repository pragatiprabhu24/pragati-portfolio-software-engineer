import { describe, it, expect } from 'vitest';
import { meetsContrastMinimum } from './contrast.js';

describe('meetsContrastMinimum', () => {
  it('accepts a high-contrast pair', () => {
    expect(meetsContrastMinimum('#7C6FF5', '#0B0B0E')).toBe(true);
  });

  it('rejects a near-identical pair', () => {
    expect(meetsContrastMinimum('#0B0B0E', '#0C0C0F')).toBe(false);
  });
});
