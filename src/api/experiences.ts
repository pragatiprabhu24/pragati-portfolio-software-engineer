import { useQuery } from '@tanstack/react-query';
import { apiFetch } from './client';
import { asArray } from './utils';
import type { Experience } from '@/types';

export function fetchExperiences(): Promise<Experience[]> {
  return apiFetch<unknown>('/api/experiences').then((d) => asArray<Experience>(d));
}

export function useExperiences() {
  return useQuery({ queryKey: ['experiences'], queryFn: fetchExperiences });
}
