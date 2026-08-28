import { describe, it, expect } from 'vitest';
import { computeThemeVars, hexToRgbTriple } from './computeThemeVars';
import type { SiteSettings } from '@/types';

const baseSettings: SiteSettings = {
  id: 1,
  heroHeadline: 'Pragati Prabhu',
  heroSubtext: 'Full Stack Developer',
  themeMode: 'dark',
  accentColor: '#7C6FF5',
  fontHeading: 'sora',
  fontBody: 'inter',
  seoTitle: 'x',
  seoDescription: 'x',
  ogImageUrl: null,
  createdAt: '',
  updatedAt: '',
};

describe('computeThemeVars', () => {
  it('uses the admin-set theme mode when there is no visitor override', () => {
    const result = computeThemeVars(baseSettings, null);
    expect(result.mode).toBe('dark');
  });

  it('lets a visitor override win over the admin-set mode', () => {
    const result = computeThemeVars(baseSettings, 'light');
    expect(result.mode).toBe('light');
  });

  it('applies the accent color as an RGB triple CSS variable (for Tailwind alpha-modifier support)', () => {
    const result = computeThemeVars(baseSettings, null);
    expect(result.vars['--accent']).toBe('124 111 245');
  });

  it('resolves heading and body fonts via getFontStack', () => {
    const result = computeThemeVars(baseSettings, null);
    expect(result.vars['--font-heading']).toContain('Sora');
    expect(result.vars['--font-body']).toContain('Inter');
  });

  it('fills in safe defaults for a settings response missing fields (e.g. malformed HTTP 200)', () => {
    const result = computeThemeVars({}, null);
    expect(result.mode).toBe('dark');
    expect(result.vars['--accent']).toBe('124 111 245');
    expect(result.vars['--font-heading']).toContain('Sora');
    expect(result.vars['--font-body']).toContain('Inter');
  });
});

describe('hexToRgbTriple', () => {
  it('converts a 6-digit hex color to a space-separated RGB triple', () => {
    expect(hexToRgbTriple('#7C6FF5')).toBe('124 111 245');
  });

  it('converts a hex color without a leading #', () => {
    expect(hexToRgbTriple('0b0b0e')).toBe('11 11 14');
  });

  it('expands a 3-digit hex shorthand', () => {
    expect(hexToRgbTriple('#fff')).toBe('255 255 255');
  });

  it('falls back to the default accent color for malformed input', () => {
    expect(hexToRgbTriple('not-a-color')).toBe('124 111 245');
  });
});
