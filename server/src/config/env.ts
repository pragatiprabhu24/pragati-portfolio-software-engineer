import 'dotenv/config';
import { z } from 'zod';
import { isSupportedDatabaseUrl } from '../db/client.js';

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  // postgres://… (Neon in production), pglite:<dir> for local dev, or :memory:.
  DATABASE_URL: z
    .string()
    .refine(isSupportedDatabaseUrl, 'DATABASE_URL must be a postgres:// URL, pglite:<dir>, or :memory:'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  ADMIN_EMAIL: z.string().email(),
  ADMIN_PASSWORD: z.string().min(8, 'ADMIN_PASSWORD must be at least 8 characters'),
  CORS_ORIGIN: z.string().min(1),
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(source: Record<string, string | undefined> = process.env): Env {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    throw new Error(`Invalid environment configuration: ${result.error.message}`);
  }
  return result.data;
}

export const env = loadEnv();
