import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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

export interface ProjectInput {
  name: string;
  description: string;
  detailedDescription: string;
  technologies?: string[];
  category: string;
  images?: string[];
  githubUrl?: string | null;
  liveUrl?: string | null;
  featured?: boolean;
  sortOrder?: number;
}

export function createProject(input: ProjectInput): Promise<Project> {
  return apiFetch<Project>('/api/admin/projects', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateProject(id: number, input: Partial<ProjectInput>): Promise<Project> {
  return apiFetch<Project>(`/api/admin/projects/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function deleteProject(id: number): Promise<void> {
  return apiFetch<void>(`/api/admin/projects/${id}`, { method: 'DELETE' });
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createProject,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: Partial<ProjectInput> }) => updateProject(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteProject,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
  });
}
