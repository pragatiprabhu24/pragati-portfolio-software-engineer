import { useQuery } from '@tanstack/react-query';
import { apiFetch } from './client';
import { asArray } from './utils';
import type { Skill } from '@/types';

export function fetchSkills(): Promise<Skill[]> {
  return apiFetch<unknown>('/api/skills').then((d) => asArray<Skill>(d));
}

export function useSkills() {
  return useQuery({ queryKey: ['skills'], queryFn: fetchSkills });
}
