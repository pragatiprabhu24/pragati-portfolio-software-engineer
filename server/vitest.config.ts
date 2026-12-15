import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: false,
    // Each test spins up its own in-memory Postgres (PGlite) and bcrypt is
    // deliberately slow; 5s is too tight when every file runs in parallel.
    testTimeout: 30_000,
    hookTimeout: 60_000,
    env: {
      PORT: '4000',
      NODE_ENV: 'test',
      DATABASE_URL: ':memory:',
      JWT_SECRET: 'a'.repeat(32),
      ADMIN_EMAIL: 'admin@example.com',
      ADMIN_PASSWORD: 'a-strong-password',
      CORS_ORIGIN: 'http://localhost:5173',
    },
  },
});
