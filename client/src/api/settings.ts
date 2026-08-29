import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from './client';
import type { SiteSettings, ThemeMode, FontKey } from '@/types';

export function fetchSettings(): Promise<SiteSettings> {
  return apiFetch<SiteSettings>('/api/settings');
}

export function useSettings() {
  return useQuery({ queryKey: ['settings'], queryFn: fetchSettings, staleTime: Infinity });
}

export interface SettingsUpdateInput {
  heroHeadline?: string;
  heroSubtext?: string;
  themeMode?: ThemeMode;
  accentColor?: string;
  fontHeading?: FontKey;
  fontBody?: FontKey;
  seoTitle?: string;
  seoDescription?: string;
  ogImageUrl?: string | null;
}

export function updateSettings(input: SettingsUpdateInput): Promise<SiteSettings> {
  return apiFetch<SiteSettings>('/api/admin/settings', {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateSettings,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['settings'] }),
  });
}
