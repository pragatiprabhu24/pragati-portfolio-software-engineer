import { describe, it, expect } from 'vitest';
import { computeThemeVars } from './computeThemeVars';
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

  it('applies the accent color as a CSS variable', () => {
    const result = computeThemeVars(baseSettings, null);
    expect(result.vars['--accent']).toBe('#7C6FF5');
  });

  it('resolves heading and body fonts via getFontStack', () => {
    const result = computeThemeVars(baseSettings, null);
    expect(result.vars['--font-heading']).toContain('Sora');
    expect(result.vars['--font-body']).toContain('Inter');
  });
});
