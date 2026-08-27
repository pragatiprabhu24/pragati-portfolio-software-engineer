import { describe, it, expect } from 'vitest';
import { loadEnv } from './env.js';

const validSource = {
  PORT: '4000',
  NODE_ENV: 'test',
  DATABASE_URL: 'file:./data/test.db',
  JWT_SECRET: 'a'.repeat(32),
  ADMIN_EMAIL: 'admin@example.com',
  ADMIN_PASSWORD: 'a-strong-password',
  CORS_ORIGIN: 'http://localhost:5173',
  UPLOAD_DIR: './uploads',
};

describe('loadEnv', () => {
  it('parses a valid environment', () => {
    const env = loadEnv(validSource);
    expect(env.PORT).toBe(4000);
    expect(env.NODE_ENV).toBe('test');
    expect(env.JWT_SECRET).toBe(validSource.JWT_SECRET);
  });

  it('throws when a required variable is missing', () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { JWT_SECRET, ...rest } = validSource;
    expect(() => loadEnv(rest)).toThrow();
  });

  it('throws when JWT_SECRET is too short', () => {
    expect(() => loadEnv({ ...validSource, JWT_SECRET: 'short' })).toThrow();
  });
});
