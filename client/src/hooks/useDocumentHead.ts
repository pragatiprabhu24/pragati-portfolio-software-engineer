import { useEffect } from 'react';
import { useSettings } from '@/api/settings';
import { buildMetaTags } from './buildMetaTags';

function upsertMetaTag(tag: { name?: string; property?: string; content: string }) {
  const selector = tag.name ? `meta[name="${tag.name}"]` : `meta[property="${tag.property}"]`;
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    if (tag.name) element.setAttribute('name', tag.name);
    if (tag.property) element.setAttribute('property', tag.property);
    document.head.appendChild(element);
  }
  element.setAttribute('content', tag.content);
}

export function useDocumentHead(): void {
  const { data: settings } = useSettings();

  useEffect(() => {
    if (!settings) return;
    document.title = settings.seoTitle;
    buildMetaTags(settings).forEach(upsertMetaTag);
  }, [settings]);
}
