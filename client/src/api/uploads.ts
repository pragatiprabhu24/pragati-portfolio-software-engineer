import { useMutation } from '@tanstack/react-query';
import { apiFetch } from './client';

export function uploadImage(file: File): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append('file', file);
  return apiFetch<{ url: string }>('/api/admin/uploads', {
    method: 'POST',
    body: formData,
  });
}

export function useUploadImage() {
  return useMutation({ mutationFn: uploadImage });
}
