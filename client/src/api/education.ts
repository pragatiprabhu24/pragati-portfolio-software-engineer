import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from './client';
import { asArray } from './utils';
import type { Education } from '@/types';

export function fetchEducation(): Promise<Education[]> {
  return apiFetch<unknown>('/api/education').then((d) => asArray<Education>(d));
}

export function useEducation() {
  return useQuery({ queryKey: ['education'], queryFn: fetchEducation });
}

export interface EducationInput {
  institution: string;
  degree: string;
  startDate?: string;
  endDate?: string | null;
  description?: string;
  sortOrder?: number;
}

export function createEducation(input: EducationInput): Promise<Education> {
  return apiFetch<Education>('/api/admin/education', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateEducation(id: number, input: Partial<EducationInput>): Promise<Education> {
  return apiFetch<Education>(`/api/admin/education/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function deleteEducation(id: number): Promise<void> {
  return apiFetch<void>(`/api/admin/education/${id}`, { method: 'DELETE' });
}

export function useCreateEducation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createEducation,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['education'] }),
  });
}

export function useUpdateEducation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: Partial<EducationInput> }) => updateEducation(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['education'] }),
  });
}

export function useDeleteEducation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteEducation,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['education'] }),
  });
}
