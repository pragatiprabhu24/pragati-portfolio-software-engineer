import type { SiteSettings } from '@/types';

interface MetaTag {
  name?: string;
  property?: string;
  content: string;
}

export function buildMetaTags(settings: SiteSettings): MetaTag[] {
  const tags: MetaTag[] = [
    { name: 'description', content: settings.seoDescription },
    { property: 'og:title', content: settings.seoTitle },
    { property: 'og:description', content: settings.seoDescription },
  ];
  if (settings.ogImageUrl) {
    tags.push({ property: 'og:image', content: settings.ogImageUrl });
  }
  return tags;
}
