import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from './client';
import { asArray } from './utils';
import type { Experience } from '@/types';

export function fetchExperiences(): Promise<Experience[]> {
  return apiFetch<unknown>('/api/experiences').then((d) => asArray<Experience>(d));
}

export function useExperiences() {
  return useQuery({ queryKey: ['experiences'], queryFn: fetchExperiences });
}

export interface ExperienceInput {
  company: string;
  position: string;
  location?: string;
  startDate: string;
  endDate: string | null;
  description: string;
  technologies?: string[];
  highlights?: string[];
  sortOrder?: number;
}

export function createExperience(input: ExperienceInput): Promise<Experience> {
  return apiFetch<Experience>('/api/admin/experiences', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateExperience(id: number, input: Partial<ExperienceInput>): Promise<Experience> {
  return apiFetch<Experience>(`/api/admin/experiences/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function deleteExperience(id: number): Promise<void> {
  return apiFetch<void>(`/api/admin/experiences/${id}`, { method: 'DELETE' });
}

export function useCreateExperience() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createExperience,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['experiences'] }),
  });
}

export function useUpdateExperience() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: Partial<ExperienceInput> }) => updateExperience(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['experiences'] }),
  });
}

export function useDeleteExperience() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteExperience,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['experiences'] }),
  });
}
