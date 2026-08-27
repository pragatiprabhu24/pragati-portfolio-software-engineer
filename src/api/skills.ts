import { useQuery } from '@tanstack/react-query';
import { apiFetch } from './client';
import type { Skill } from '@/types';

export function fetchSkills(): Promise<Skill[]> {
  return apiFetch<Skill[]>('/api/skills');
}

export function useSkills() {
  return useQuery({ queryKey: ['skills'], queryFn: fetchSkills });
}
