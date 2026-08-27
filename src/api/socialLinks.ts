import { useQuery } from '@tanstack/react-query';
import { apiFetch } from './client';
import type { SocialLink } from '@/types';

export function fetchSocialLinks(): Promise<SocialLink[]> {
  return apiFetch<SocialLink[]>('/api/social-links');
}

export function useSocialLinks() {
  return useQuery({ queryKey: ['socialLinks'], queryFn: fetchSocialLinks });
}
