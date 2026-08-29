const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

if (import.meta.env.PROD && !import.meta.env.VITE_API_URL) {
  console.error('VITE_API_URL is not set — falling back to http://localhost:4000, which will not work in production.');
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = { ...(init?.headers as Record<string, string>) };
  // Only default Content-Type when the request actually has a body — GET
  // requests with no body shouldn't send it — and let a caller-supplied
  // header of the same name win.
  if (init?.body && !(init.body instanceof FormData) && !('Content-Type' in headers)) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    ...init,
    headers,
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

  const text = await response.text();
  if (!text) {
    return undefined as T;
  }
  return JSON.parse(text) as T;
}
