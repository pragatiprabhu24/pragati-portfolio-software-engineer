import { useMutation } from '@tanstack/react-query';
import { apiFetch } from './client';
import type { ContactMessageInput } from '@/types';

export function submitContactMessage(input: ContactMessageInput): Promise<{ ok: true }> {
  return apiFetch<{ ok: true }>('/api/contact', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function useSubmitContactMessage() {
  return useMutation({ mutationFn: submitContactMessage });
}
