import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from './client';
import { asArray } from './utils';
import type { SocialLink } from '@/types';

export function fetchSocialLinks(): Promise<SocialLink[]> {
  return apiFetch<unknown>('/api/social-links').then((d) => asArray<SocialLink>(d));
}

export function useSocialLinks() {
  return useQuery({ queryKey: ['socialLinks'], queryFn: fetchSocialLinks });
}

export interface SocialLinkInput {
  platform: string;
  url: string;
  sortOrder?: number;
}

export function createSocialLink(input: SocialLinkInput): Promise<SocialLink> {
  return apiFetch<SocialLink>('/api/admin/social-links', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateSocialLink(id: number, input: Partial<SocialLinkInput>): Promise<SocialLink> {
  return apiFetch<SocialLink>(`/api/admin/social-links/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function deleteSocialLink(id: number): Promise<void> {
  return apiFetch<void>(`/api/admin/social-links/${id}`, { method: 'DELETE' });
}

export function useCreateSocialLink() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSocialLink,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['socialLinks'] }),
  });
}

export function useUpdateSocialLink() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: Partial<SocialLinkInput> }) => updateSocialLink(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['socialLinks'] }),
  });
}

export function useDeleteSocialLink() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteSocialLink,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['socialLinks'] }),
  });
}
