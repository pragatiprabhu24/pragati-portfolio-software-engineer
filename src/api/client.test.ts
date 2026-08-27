import { describe, it, expect, vi, afterEach } from 'vitest';
import { apiFetch, ApiError } from './client';

describe('apiFetch', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('returns parsed JSON on success', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ hello: 'world' }),
    } as unknown as Response);

    const result = await apiFetch<{ hello: string }>('/api/health');
    expect(result.hello).toBe('world');
  });

  it('sends credentials: include on every request', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) } as unknown as Response);
    global.fetch = fetchMock;

    await apiFetch('/api/health');

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/health'),
      expect.objectContaining({ credentials: 'include' }),
    );
  });

  it('throws ApiError with the server message on a non-2xx response', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({ error: { message: 'Not found' } }),
    } as unknown as Response);

    await expect(apiFetch('/api/missing')).rejects.toThrow('Not found');
    await expect(apiFetch('/api/missing')).rejects.toBeInstanceOf(ApiError);
  });

  it('falls back to a generic message when the error body is unparseable', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => {
        throw new Error('not json');
      },
    } as unknown as Response);

    await expect(apiFetch('/api/broken')).rejects.toThrow('Request failed with status 500');
  });

  it('preserves both default and custom headers', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) } as unknown as Response);
    global.fetch = fetchMock;

    await apiFetch('/api/data', { headers: { 'X-Custom': 'value' } });

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/data'),
      expect.objectContaining({
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
          'X-Custom': 'value',
        }),
      }),
    );
  });
});
