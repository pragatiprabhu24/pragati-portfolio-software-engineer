import { useQuery } from '@tanstack/react-query';
import { apiFetch } from './client';
import { asArray } from './utils';
import type { SocialLink } from '@/types';

export function fetchSocialLinks(): Promise<SocialLink[]> {
  return apiFetch<unknown>('/api/social-links').then((d) => asArray<SocialLink>(d));
}

export function useSocialLinks() {
  return useQuery({ queryKey: ['socialLinks'], queryFn: fetchSocialLinks });
}
