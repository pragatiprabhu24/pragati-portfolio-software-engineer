import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from './client';
import type { Profile } from '@/types';

export function fetchProfile(): Promise<Profile> {
  return apiFetch<Profile>('/api/profile');
}

export function useProfile() {
  return useQuery({ queryKey: ['profile'], queryFn: fetchProfile });
}

export interface ProfileUpdateInput {
  name?: string;
  title?: string;
  intro?: string;
  aboutText?: string;
  profileImageUrl?: string | null;
  resumeUrl?: string | null;
}

export function updateProfile(input: ProfileUpdateInput): Promise<Profile> {
  return apiFetch<Profile>('/api/admin/profile', {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateProfile,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profile'] }),
  });
}
