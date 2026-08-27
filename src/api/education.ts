import { useQuery } from '@tanstack/react-query';
import { apiFetch } from './client';
import type { Education } from '@/types';

export function fetchEducation(): Promise<Education[]> {
  return apiFetch<Education[]>('/api/education');
}

export function useEducation() {
  return useQuery({ queryKey: ['education'], queryFn: fetchEducation });
}
