const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  });

  if (!response.ok) {
    try {
      const body = (await response.json()) as { error?: { message?: string } };
      throw new ApiError(response.status, body.error?.message ?? `Request failed with status ${response.status}`);
    } catch (err) {
      if (err instanceof ApiError) throw err;
      throw new ApiError(response.status, `Request failed with status ${response.status}`);
    }
  }

  return response.json() as Promise<T>;
}
