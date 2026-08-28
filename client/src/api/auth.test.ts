import { describe, it, expect, vi, afterEach } from 'vitest';
import * as client from './client';
import { loginAdmin, logoutAdmin, fetchCurrentAdmin } from './auth';

describe('auth API module', () => {
  afterEach(() => vi.restoreAllMocks());

  it('loginAdmin POSTs credentials to /api/admin/login', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue({ email: 'admin@example.com' });
    await loginAdmin('admin@example.com', 'password123');
    expect(spy).toHaveBeenCalledWith('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@example.com', password: 'password123' }),
    });
  });

  it('logoutAdmin POSTs to /api/admin/logout', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue(undefined);
    await logoutAdmin();
    expect(spy).toHaveBeenCalledWith('/api/admin/logout', { method: 'POST' });
  });

  it('fetchCurrentAdmin calls GET /api/admin/me', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue({ email: 'admin@example.com' });
    await fetchCurrentAdmin();
    expect(spy).toHaveBeenCalledWith('/api/admin/me');
  });
});
