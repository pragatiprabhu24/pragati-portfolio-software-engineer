import { describe, it, expect } from 'vitest';
import { buildMetaTags } from './buildMetaTags';
import type { SiteSettings } from '@/types';

const baseSettings: SiteSettings = {
  id: 1,
  heroHeadline: 'x',
  heroSubtext: 'x',
  themeMode: 'dark',
  accentColor: '#7C6FF5',
  fontHeading: 'sora',
  fontBody: 'inter',
  seoTitle: 'Pragati Prabhu — Full Stack Developer',
  seoDescription: 'Portfolio of Pragati Prabhu.',
  ogImageUrl: null,
  createdAt: '',
  updatedAt: '',
};

describe('buildMetaTags', () => {
  it('includes a description tag from seoDescription', () => {
    const tags = buildMetaTags(baseSettings);
    const description = tags.find((t) => t.name === 'description');
    expect(description?.content).toBe('Portfolio of Pragati Prabhu.');
  });

  it('includes og:title and og:description from seoTitle/seoDescription', () => {
    const tags = buildMetaTags(baseSettings);
    expect(tags.find((t) => t.property === 'og:title')?.content).toBe(baseSettings.seoTitle);
    expect(tags.find((t) => t.property === 'og:description')?.content).toBe(baseSettings.seoDescription);
  });

  it('omits og:image when ogImageUrl is null', () => {
    const tags = buildMetaTags(baseSettings);
    expect(tags.find((t) => t.property === 'og:image')).toBeUndefined();
  });

  it('includes og:image when ogImageUrl is set', () => {
    const tags = buildMetaTags({ ...baseSettings, ogImageUrl: 'https://example.com/og.png' });
    expect(tags.find((t) => t.property === 'og:image')?.content).toBe('https://example.com/og.png');
  });
});
