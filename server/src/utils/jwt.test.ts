import { describe, it, expect } from 'vitest';
import { signAdminToken, verifyAdminToken } from './jwt.js';

describe('jwt utils', () => {
  it('round-trips a valid token', () => {
    const token = signAdminToken({ sub: 1, email: 'admin@example.com' });
    const payload = verifyAdminToken(token);
    expect(payload.sub).toBe(1);
    expect(payload.email).toBe('admin@example.com');
  });

  it('throws on a garbage token', () => {
    expect(() => verifyAdminToken('not-a-real-token')).toThrow();
  });
});
