import { useQuery } from '@tanstack/react-query';
import { apiFetch } from './client';
import type { Experience } from '@/types';

export function fetchExperiences(): Promise<Experience[]> {
  return apiFetch<Experience[]>('/api/experiences');
}

export function useExperiences() {
  return useQuery({ queryKey: ['experiences'], queryFn: fetchExperiences });
}
