import { useQuery } from '@tanstack/react-query';
import { apiFetch } from './client';
import type { SiteSettings } from '@/types';

export function fetchSettings(): Promise<SiteSettings> {
  return apiFetch<SiteSettings>('/api/settings');
}

export function useSettings() {
  return useQuery({ queryKey: ['settings'], queryFn: fetchSettings, staleTime: Infinity });
}
