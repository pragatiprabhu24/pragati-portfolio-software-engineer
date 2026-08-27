import { useQuery } from '@tanstack/react-query';
import { apiFetch } from './client';
import type { Project } from '@/types';

export function fetchProjects(): Promise<Project[]> {
  return apiFetch<Project[]>('/api/projects');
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
