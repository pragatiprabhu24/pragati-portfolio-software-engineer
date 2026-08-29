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
      text: async () => JSON.stringify({ hello: 'world' }),
    } as unknown as Response);

    const result = await apiFetch<{ hello: string }>('/api/health');
    expect(result.hello).toBe('world');
  });

  it('sends credentials: include on every request', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, text: async () => '{}' } as unknown as Response);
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

  it('does not send Content-Type on a bodyless (GET) request, but preserves custom headers', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, text: async () => '{}' } as unknown as Response);
    global.fetch = fetchMock;

    await apiFetch('/api/data', { headers: { 'X-Custom': 'value' } });

    const [, options] = fetchMock.mock.calls[0] as [string, RequestInit];
    const headers = options.headers as Record<string, string>;
    expect(headers['X-Custom']).toBe('value');
    expect(headers['Content-Type']).toBeUndefined();
  });

  it('defaults Content-Type to application/json for a request with a body', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, text: async () => '{}' } as unknown as Response);
    global.fetch = fetchMock;

    await apiFetch('/api/data', { method: 'POST', body: JSON.stringify({ a: 1 }), headers: { 'X-Custom': 'value' } });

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

  it('lets a caller-supplied Content-Type header win over the default', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, text: async () => '{}' } as unknown as Response);
    global.fetch = fetchMock;

    await apiFetch('/api/data', {
      method: 'POST',
      body: 'plain text',
      headers: { 'Content-Type': 'text/plain' },
    });

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/data'),
      expect.objectContaining({
        headers: expect.objectContaining({ 'Content-Type': 'text/plain' }),
      }),
    );
  });

  it('does not set Content-Type for a FormData body, letting fetch set its own multipart boundary', async () => {
    const formData = new FormData();
    formData.append('file', new Blob(['x']), 'x.png');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, status: 201, text: async () => JSON.stringify({ url: '/uploads/x.png' }) } as Response),
    );
    await apiFetch('/api/admin/uploads', { method: 'POST', body: formData });
    const [, init] = (fetch as unknown as { mock: { calls: unknown[][] } }).mock.calls[0] as [string, RequestInit];
    const headers = init.headers as Record<string, string>;
    expect(headers['Content-Type']).toBeUndefined();
  });
});
