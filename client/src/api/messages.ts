import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from './client';
import { asArray } from './utils';
import type { ContactMessage } from '@/types';

export function fetchMessages(): Promise<ContactMessage[]> {
  return apiFetch<unknown>('/api/admin/messages').then((d) => asArray<ContactMessage>(d));
}

export function markMessageRead(id: number): Promise<ContactMessage> {
  return apiFetch<ContactMessage>(`/api/admin/messages/${id}/read`, { method: 'PATCH' });
}

export function deleteMessage(id: number): Promise<void> {
  return apiFetch<void>(`/api/admin/messages/${id}`, { method: 'DELETE' });
}

export function useMessages() {
  return useQuery({ queryKey: ['messages'], queryFn: fetchMessages });
}

export function useMarkMessageRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markMessageRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['messages'] }),
  });
}

export function useDeleteMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteMessage,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['messages'] }),
  });
}
