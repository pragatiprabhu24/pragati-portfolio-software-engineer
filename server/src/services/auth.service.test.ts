import { describe, it, expect, beforeAll } from 'vitest';
import { pushSchema } from '../db/push.js';
import { adminUsers } from '../db/schema.js';
import { hashPassword } from '../utils/password.js';
import { login } from './auth.service.js';
import type { Database } from '../db/client.js';

describe('auth.service login', () => {
  let db: Database;

  beforeAll(async () => {
    const { db: created } = await pushSchema(':memory:');
    db = created as unknown as Database;
    await db.insert(adminUsers).values({
      email: 'admin@example.com',
      passwordHash: await hashPassword('correct-password'),
    });
  });

  it('returns a token for correct credentials', async () => {
    const result = await login(db, 'admin@example.com', 'correct-password');
    expect(result.token).toBeTruthy();
    expect(result.email).toBe('admin@example.com');
  });

  it('rejects an unknown email', async () => {
    await expect(login(db, 'nobody@example.com', 'whatever')).rejects.toThrow();
  });

  it('rejects a wrong password', async () => {
    await expect(login(db, 'admin@example.com', 'wrong-password')).rejects.toThrow();
  });
});
