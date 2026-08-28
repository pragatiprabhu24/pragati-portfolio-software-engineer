import { useQuery } from '@tanstack/react-query';
import { apiFetch } from './client';
import type { Profile } from '@/types';

export function fetchProfile(): Promise<Profile> {
  return apiFetch<Profile>('/api/profile');
}

export function useProfile() {
  return useQuery({ queryKey: ['profile'], queryFn: fetchProfile });
}
