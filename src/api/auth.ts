import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from './client';

interface AdminIdentity {
  email: string;
}

const ADMIN_ME_QUERY_KEY = ['admin', 'me'] as const;

export function loginAdmin(email: string, password: string): Promise<AdminIdentity> {
  return apiFetch<AdminIdentity>('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function logoutAdmin(): Promise<void> {
  return apiFetch<void>('/api/admin/logout', { method: 'POST' });
}

export function fetchCurrentAdmin(): Promise<AdminIdentity> {
  return apiFetch<AdminIdentity>('/api/admin/me');
}

export function useAuth() {
  const { data, isLoading, isSuccess } = useQuery({
    queryKey: ADMIN_ME_QUERY_KEY,
    queryFn: fetchCurrentAdmin,
    retry: false,
    staleTime: 0,
    throwOnError: false,
  });

  return {
    admin: data,
    isLoading,
    isAuthenticated: isSuccess,
  };
}

export function useLoginMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) => loginAdmin(email, password),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_ME_QUERY_KEY });
    },
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logoutAdmin,
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ADMIN_ME_QUERY_KEY });
    },
    onError: (error) => {
      console.error('Logout request failed', error);
    },
  });
}
