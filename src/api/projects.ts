import { useQuery } from '@tanstack/react-query';
import { apiFetch } from './client';
import { asArray } from './utils';
import type { Project } from '@/types';

export function fetchProjects(): Promise<Project[]> {
  return apiFetch<unknown>('/api/projects').then((d) => asArray<Project>(d));
}

export function fetchProjectBySlug(slug: string): Promise<Project> {
  return apiFetch<Project>(`/api/projects/${slug}`);
}

export function useProjects() {
  return useQuery({ queryKey: ['projects'], queryFn: fetchProjects });
}

export function useProject(slug: string) {
  return useQuery({ queryKey: ['projects', slug], queryFn: () => fetchProjectBySlug(slug) });
}
