import { useQuery } from '@tanstack/react-query';
import { apiFetch } from './client';
import { asArray } from './utils';
import type { Education } from '@/types';

export function fetchEducation(): Promise<Education[]> {
  return apiFetch<unknown>('/api/education').then((d) => asArray<Education>(d));
}

export function useEducation() {
  return useQuery({ queryKey: ['education'], queryFn: fetchEducation });
}
