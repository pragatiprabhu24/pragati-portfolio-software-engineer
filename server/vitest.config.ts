import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: false,
    env: {
      PORT: '4000',
      NODE_ENV: 'test',
      DATABASE_URL: 'file:./data/test.db',
      JWT_SECRET: 'a'.repeat(32),
      ADMIN_EMAIL: 'admin@example.com',
      ADMIN_PASSWORD: 'a-strong-password',
      CORS_ORIGIN: 'http://localhost:5173',
      UPLOAD_DIR: './uploads',
    },
  },
});
