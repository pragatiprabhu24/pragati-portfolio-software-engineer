import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from './client';
import { asArray } from './utils';
import type { Skill, SkillLevel } from '@/types';

export function fetchSkills(): Promise<Skill[]> {
  return apiFetch<unknown>('/api/skills').then((d) => asArray<Skill>(d));
}

export function useSkills() {
  return useQuery({ queryKey: ['skills'], queryFn: fetchSkills });
}

export interface SkillInput {
  name: string;
  category: string;
  level: SkillLevel;
  icon: string;
  sortOrder?: number;
}

export function createSkill(input: SkillInput): Promise<Skill> {
  return apiFetch<Skill>('/api/admin/skills', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateSkill(id: number, input: Partial<SkillInput>): Promise<Skill> {
  return apiFetch<Skill>(`/api/admin/skills/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function deleteSkill(id: number): Promise<void> {
  return apiFetch<void>(`/api/admin/skills/${id}`, { method: 'DELETE' });
}

export function useCreateSkill() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSkill,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['skills'] }),
  });
}

export function useUpdateSkill() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: Partial<SkillInput> }) => updateSkill(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['skills'] }),
  });
}

export function useDeleteSkill() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteSkill,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['skills'] }),
  });
}
