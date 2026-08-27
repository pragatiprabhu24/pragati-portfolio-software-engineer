# Portfolio Backend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Express + TypeScript backend (database, auth, content API, admin CRUD, contact endpoint, image uploads) for Pragati Prabhu's portfolio, so the frontend (a separate plan) has a working API to consume.

**Architecture:** Layered Express app (`routes → controllers → services → db`) in `/server`, using libSQL (SQLite-compatible; local file in dev, hosted libSQL/Turso in prod) via Drizzle ORM — one schema targets both environments with no rewrite. JWT-in-httpOnly-cookie auth for a single seeded admin user. All public content served read-only; all writes require auth.

**Tech Stack:** Node.js, TypeScript, Express, Drizzle ORM (`drizzle-orm/libsql`, `@libsql/client`), zod, bcryptjs, jsonwebtoken, cookie-parser, multer, express-rate-limit, cors, vitest + supertest for tests, tsx for dev.

**Spec:** `docs/superpowers/specs/2026-08-26-portfolio-design.md` (sections 3, 4, 5, 9, 10, 11, 12 apply directly; DB tech refined from "SQLite/Postgres" to libSQL per the note above — same intent, cleaner execution)

## Global Constraints

- TypeScript strict mode on; no `any` (spec: coding rules).
- No secrets hardcoded anywhere; all via env vars, documented in `server/.env.example` (spec §11).
- Centralized error handling — no per-route try/catch duplication (spec §10).
- All request bodies validated with zod (spec §10).
- No `console.log` in committed code — use the `pino`-free minimal logger added in Task 1, or nothing.
- Every table has `created_at`/`updated_at` where the spec lists them (spec §4).
- Passwords hashed with bcryptjs, never stored or logged plaintext (spec §9).
- Public `GET` routes are unauthenticated; every mutating route lives under `/api/admin/*` and requires auth (spec §4, §9).

---

## Task 1: Project scaffold, env config, and dev tooling

**Files:**
- Create: `server/package.json`
- Create: `server/tsconfig.json`
- Create: `server/.env.example`
- Create: `server/.eslintrc.cjs`
- Create: `server/.prettierrc`
- Create: `server/vitest.config.ts`
- Create: `server/src/config/env.ts`
- Create: `server/src/config/env.test.ts`
- Create: `server/src/index.ts` (placeholder entry, replaced in Task 7)

**Interfaces:**
- Produces: `env` object exported from `server/src/config/env.ts` with shape `{ PORT: number, NODE_ENV: 'development'|'production'|'test', DATABASE_URL: string, JWT_SECRET: string, ADMIN_EMAIL: string, ADMIN_PASSWORD: string, CORS_ORIGIN: string, UPLOAD_DIR: string }`, and a function `loadEnv(source?: NodeJS.ProcessEnv): Env` used by the test.

- [ ] **Step 1: Create `server/package.json`**

```json
{
  "name": "portfolio-server",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc -p tsconfig.json",
    "start": "node dist/index.js",
    "typecheck": "tsc --noEmit",
    "lint": "eslint src --ext .ts",
    "test": "vitest run",
    "test:watch": "vitest",
    "db:push": "tsx src/db/push.ts",
    "db:seed": "tsx src/db/seed.ts"
  },
  "dependencies": {
    "@libsql/client": "^0.14.0",
    "bcryptjs": "^2.4.3",
    "cookie-parser": "^1.4.6",
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "drizzle-orm": "^0.33.0",
    "express": "^4.19.2",
    "express-rate-limit": "^7.4.0",
    "jsonwebtoken": "^9.0.2",
    "multer": "^1.4.5-lts.1",
    "zod": "^3.23.8"
  },
  "devDependencies": {
    "@types/cookie-parser": "^1.4.7",
    "@types/cors": "^2.8.17",
    "@types/express": "^4.17.21",
    "@types/jsonwebtoken": "^9.0.6",
    "@types/multer": "^1.4.11",
    "@types/node": "^20.14.0",
    "@types/supertest": "^6.0.2",
    "drizzle-kit": "^0.24.0",
    "eslint": "^8.57.0",
    "@typescript-eslint/eslint-plugin": "^7.16.0",
    "@typescript-eslint/parser": "^7.16.0",
    "prettier": "^3.3.3",
    "supertest": "^7.0.0",
    "tsx": "^4.16.0",
    "typescript": "^5.5.0",
    "vitest": "^2.0.0"
  }
}
```

- [ ] **Step 2: Create `server/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "lib": ["ES2022"],
    "outDir": "dist",
    "rootDir": "src",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": false
  },
  "include": ["src"]
}
```

- [ ] **Step 3: Create `server/.env.example`**

```
PORT=4000
NODE_ENV=development
DATABASE_URL=file:./data/dev.db
JWT_SECRET=replace-with-a-long-random-string
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=replace-with-a-strong-password
CORS_ORIGIN=http://localhost:5173
UPLOAD_DIR=./uploads
```

- [ ] **Step 4: Create `server/.eslintrc.cjs`**

```js
module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  plugins: ['@typescript-eslint'],
  extends: ['eslint:recommended', 'plugin:@typescript-eslint/recommended'],
  parserOptions: { ecmaVersion: 2022, sourceType: 'module' },
  env: { node: true, es2022: true },
  rules: {
    '@typescript-eslint/no-explicit-any': 'error',
    'no-console': ['warn', { allow: ['warn', 'error'] }],
  },
  ignorePatterns: ['dist', 'node_modules'],
};
```

- [ ] **Step 5: Create `server/.prettierrc`**

```json
{ "semi": true, "singleQuote": true, "trailingComma": "all", "printWidth": 100 }
```

- [ ] **Step 6: Create `server/vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: false,
  },
});
```

- [ ] **Step 7: Write the failing test for env loading**

```ts
// server/src/config/env.test.ts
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
    const { JWT_SECRET, ...rest } = validSource;
    expect(() => loadEnv(rest)).toThrow();
  });

  it('throws when JWT_SECRET is too short', () => {
    expect(() => loadEnv({ ...validSource, JWT_SECRET: 'short' })).toThrow();
  });
});
```

- [ ] **Step 8: Run the test to verify it fails**

Run (from `server/`): `npm install && npm test`
Expected: FAIL — `env.ts` does not exist / no export `loadEnv`.

- [ ] **Step 9: Implement `server/src/config/env.ts`**

```ts
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  ADMIN_EMAIL: z.string().email(),
  ADMIN_PASSWORD: z.string().min(8, 'ADMIN_PASSWORD must be at least 8 characters'),
  CORS_ORIGIN: z.string().min(1),
  UPLOAD_DIR: z.string().min(1).default('./uploads'),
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
```

Note: `server/src/index.ts` does not yet call `loadEnv()` at import time in a way that breaks tests — `env` is only evaluated when `env.ts` is imported directly by app code (Task 7), not by `env.test.ts`, which imports `loadEnv` only.

- [ ] **Step 10: Create placeholder `server/src/index.ts`**

```ts
console.log('server scaffold — replaced in Task 7');
```

- [ ] **Step 11: Run the test to verify it passes**

Run: `npm test`
Expected: PASS (3 tests)

- [ ] **Step 12: Commit**

```bash
git add server/package.json server/tsconfig.json server/.env.example server/.eslintrc.cjs server/.prettierrc server/vitest.config.ts server/src/config/env.ts server/src/config/env.test.ts server/src/index.ts
git commit -m "Scaffold backend project with validated env config"
```

---

## Task 2: Database schema and connection

**Files:**
- Create: `server/drizzle.config.ts`
- Create: `server/src/db/schema.ts`
- Create: `server/src/db/client.ts`
- Create: `server/src/db/push.ts`
- Create: `server/src/db/schema.test.ts`

**Interfaces:**
- Consumes: `env` from `server/src/config/env.ts` (Task 1).
- Produces: `db` (Drizzle instance) from `server/src/db/client.ts`, exported as `export function createDb(url: string)`. Table exports from `server/src/db/schema.ts`: `adminUsers, profile, socialLinks, experiences, projects, skills, education, siteSettings, contactMessages` (Drizzle sqlite table objects) — every later task imports these exact names.

- [ ] **Step 1: Create `server/drizzle.config.ts`**

```ts
import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'sqlite',
  driver: 'turso',
  dbCredentials: {
    url: process.env.DATABASE_URL ?? 'file:./data/dev.db',
  },
});
```

- [ ] **Step 2: Write `server/src/db/schema.ts`**

```ts
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

const timestamps = {
  createdAt: text('created_at').notNull().default(sql`(current_timestamp)`),
  updatedAt: text('updated_at').notNull().default(sql`(current_timestamp)`),
};

export const adminUsers = sqliteTable('admin_users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  ...timestamps,
});

export const profile = sqliteTable('profile', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  title: text('title').notNull(),
  intro: text('intro').notNull(),
  aboutText: text('about_text').notNull(),
  profileImageUrl: text('profile_image_url'),
  resumeUrl: text('resume_url'),
  ...timestamps,
});

export const socialLinks = sqliteTable('social_links', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  platform: text('platform').notNull(),
  url: text('url').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
});

export const experiences = sqliteTable('experiences', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  company: text('company').notNull(),
  position: text('position').notNull(),
  location: text('location').notNull(),
  startDate: text('start_date').notNull(),
  endDate: text('end_date'),
  description: text('description').notNull(),
  technologies: text('technologies').notNull().default('[]'),
  highlights: text('highlights').notNull().default('[]'),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
});

export const projects = sqliteTable('projects', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description').notNull(),
  detailedDescription: text('detailed_description').notNull(),
  technologies: text('technologies').notNull().default('[]'),
  category: text('category').notNull(),
  images: text('images').notNull().default('[]'),
  githubUrl: text('github_url'),
  liveUrl: text('live_url'),
  featured: integer('featured', { mode: 'boolean' }).notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
});

export const skills = sqliteTable('skills', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  category: text('category').notNull(),
  level: text('level', { enum: ['familiar', 'proficient', 'advanced'] }).notNull(),
  icon: text('icon').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
});

export const education = sqliteTable('education', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  institution: text('institution').notNull(),
  degree: text('degree').notNull(),
  startDate: text('start_date').notNull(),
  endDate: text('end_date'),
  description: text('description').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
});

export const siteSettings = sqliteTable('site_settings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  heroHeadline: text('hero_headline').notNull(),
  heroSubtext: text('hero_subtext').notNull(),
  themeMode: text('theme_mode', { enum: ['dark', 'light'] }).notNull().default('dark'),
  accentColor: text('accent_color').notNull().default('#7C6FF5'),
  fontHeading: text('font_heading').notNull().default('sora'),
  fontBody: text('font_body').notNull().default('inter'),
  seoTitle: text('seo_title').notNull(),
  seoDescription: text('seo_description').notNull(),
  ogImageUrl: text('og_image_url'),
  ...timestamps,
});

export const contactMessages = sqliteTable('contact_messages', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  email: text('email').notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  isRead: integer('is_read', { mode: 'boolean' }).notNull().default(false),
  createdAt: text('created_at').notNull().default(sql`(current_timestamp)`),
});
```

- [ ] **Step 3: Write `server/src/db/client.ts`**

```ts
import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import * as schema from './schema.js';

export function createDb(url: string) {
  const client = createClient({ url });
  return drizzle(client, { schema });
}

export type Database = ReturnType<typeof createDb>;
```

- [ ] **Step 4: Write `server/src/db/push.ts`** (creates tables for local dev/test without a migrations directory)

```ts
import { createClient } from '@libsql/client';
import * as schema from './schema.js';
import { getTableConfig } from 'drizzle-orm/sqlite-core';
import { drizzle } from 'drizzle-orm/libsql';

export async function pushSchema(url: string) {
  const client = createClient({ url });
  const db = drizzle(client, { schema });

  for (const table of Object.values(schema)) {
    const config = getTableConfig(table);
    const columns = config.columns
      .map((col) => {
        const type = col.sqlName === 'integer' ? 'INTEGER' : 'TEXT';
        const notNull = col.notNull ? 'NOT NULL' : '';
        const pk = col.primary ? 'PRIMARY KEY AUTOINCREMENT' : '';
        const unique = col.isUnique ? 'UNIQUE' : '';
        return `"${col.name}" ${type} ${pk} ${notNull} ${unique}`.replace(/\s+/g, ' ').trim();
      })
      .join(', ');
    await client.execute(`CREATE TABLE IF NOT EXISTS "${config.name}" (${columns})`);
  }

  return { db, client };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { env } = await import('../config/env.js');
  await pushSchema(env.DATABASE_URL);
  console.log('Schema pushed to', env.DATABASE_URL);
}
```

`pushSchema` returns both `db` (the Drizzle instance later tasks query through) and `client` (the raw libSQL client, needed only for introspection like the test below) so a single connection is shared rather than opening two separate `:memory:` databases.

- [ ] **Step 5: Write the failing test**

```ts
// server/src/db/schema.test.ts
import { describe, it, expect } from 'vitest';
import { pushSchema } from './push.js';

describe('schema', () => {
  it('creates all expected tables', async () => {
    const { client } = await pushSchema(':memory:');
    const result = await client.execute("SELECT name FROM sqlite_master WHERE type='table'");
    const names = result.rows.map((r) => r.name);
    expect(names).toEqual(
      expect.arrayContaining([
        'admin_users', 'profile', 'social_links', 'experiences', 'projects',
        'skills', 'education', 'site_settings', 'contact_messages',
      ]),
    );
  });
});
```

- [ ] **Step 6: Run test to verify it fails, then implement, then pass**

Run: `npm test` → FAIL (files don't exist) → create files above → Run: `npm test` → PASS.

- [ ] **Step 7: Commit**

```bash
git add server/drizzle.config.ts server/src/db/schema.ts server/src/db/client.ts server/src/db/push.ts server/src/db/schema.test.ts
git commit -m "Add Drizzle schema and libSQL connection layer"
```

---

## Task 3: Password and JWT utilities

**Files:**
- Create: `server/src/utils/password.ts`
- Create: `server/src/utils/password.test.ts`
- Create: `server/src/utils/jwt.ts`
- Create: `server/src/utils/jwt.test.ts`

**Interfaces:**
- Consumes: `env.JWT_SECRET` from Task 1.
- Produces: `hashPassword(plain: string): Promise<string>`, `verifyPassword(plain: string, hash: string): Promise<boolean>`, `signAdminToken(payload: { sub: number; email: string }): string`, `verifyAdminToken(token: string): { sub: number; email: string }` (throws on invalid/expired).

- [ ] **Step 1: Write failing tests**

```ts
// server/src/utils/password.test.ts
import { describe, it, expect } from 'vitest';
import { hashPassword, verifyPassword } from './password.js';

describe('password utils', () => {
  it('hashes and verifies a matching password', async () => {
    const hash = await hashPassword('correct-horse-battery-staple');
    expect(await verifyPassword('correct-horse-battery-staple', hash)).toBe(true);
  });

  it('rejects a non-matching password', async () => {
    const hash = await hashPassword('correct-horse-battery-staple');
    expect(await verifyPassword('wrong-password', hash)).toBe(false);
  });
});
```

```ts
// server/src/utils/jwt.test.ts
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
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test` → FAIL (modules don't exist).

- [ ] **Step 3: Implement `server/src/utils/password.ts`**

```ts
import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 12;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}
```

- [ ] **Step 4: Implement `server/src/utils/jwt.ts`**

```ts
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export interface AdminTokenPayload {
  sub: number;
  email: string;
}

export function signAdminToken(payload: AdminTokenPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: '7d' });
}

export function verifyAdminToken(token: string): AdminTokenPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET);
  if (typeof decoded === 'string' || !('sub' in decoded) || !('email' in decoded)) {
    throw new Error('Malformed token payload');
  }
  return { sub: decoded.sub as number, email: decoded.email as string };
}
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm test` → PASS.

- [ ] **Step 6: Commit**

```bash
git add server/src/utils/password.ts server/src/utils/password.test.ts server/src/utils/jwt.ts server/src/utils/jwt.test.ts
git commit -m "Add password hashing and JWT signing utilities"
```

---

## Task 4: Error handling and validation middleware

**Files:**
- Create: `server/src/utils/AppError.ts`
- Create: `server/src/middleware/errorHandler.ts`
- Create: `server/src/middleware/errorHandler.test.ts`
- Create: `server/src/middleware/validate.ts`
- Create: `server/src/middleware/validate.test.ts`

**Interfaces:**
- Produces: `class AppError extends Error { statusCode: number; constructor(statusCode: number, message: string) }`; `errorHandler: express.ErrorRequestHandler`; `validate(schema: z.ZodSchema): express.RequestHandler` (validates `req.body`, replaces it with the parsed value, calls `next(new AppError(400, ...))` on failure).

- [ ] **Step 1: Write failing tests**

```ts
// server/src/middleware/errorHandler.test.ts
import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import { AppError } from '../utils/AppError.js';
import { errorHandler } from './errorHandler.js';

function buildApp() {
  const app = express();
  app.get('/boom', () => {
    throw new AppError(418, 'I am a teapot');
  });
  app.get('/unexpected', () => {
    throw new Error('raw error');
  });
  app.use(errorHandler);
  return app;
}

describe('errorHandler', () => {
  it('returns the AppError status code and message', async () => {
    const res = await request(buildApp()).get('/boom');
    expect(res.status).toBe(418);
    expect(res.body.error.message).toBe('I am a teapot');
  });

  it('returns 500 with a generic message for unexpected errors', async () => {
    const res = await request(buildApp()).get('/unexpected');
    expect(res.status).toBe(500);
    expect(res.body.error.message).toBe('Internal server error');
  });
});
```

```ts
// server/src/middleware/validate.test.ts
import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import { z } from 'zod';
import { validate } from './validate.js';
import { errorHandler } from './errorHandler.js';

describe('validate', () => {
  const schema = z.object({ name: z.string().min(1) });

  function buildApp() {
    const app = express();
    app.use(express.json());
    app.post('/thing', validate(schema), (req, res) => res.json({ received: req.body }));
    app.use(errorHandler);
    return app;
  }

  it('passes through valid input', async () => {
    const res = await request(buildApp()).post('/thing').send({ name: 'ok' });
    expect(res.status).toBe(200);
    expect(res.body.received.name).toBe('ok');
  });

  it('rejects invalid input with 400', async () => {
    const res = await request(buildApp()).post('/thing').send({ name: '' });
    expect(res.status).toBe(400);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test` → FAIL.

- [ ] **Step 3: Implement `server/src/utils/AppError.ts`**

```ts
export class AppError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}
```

- [ ] **Step 4: Implement `server/src/middleware/errorHandler.ts`**

```ts
import type { ErrorRequestHandler } from 'express';
import { AppError } from '../utils/AppError.js';

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: { message: err.message } });
    return;
  }
  console.error(err);
  res.status(500).json({ error: { message: 'Internal server error' } });
};
```

- [ ] **Step 5: Implement `server/src/middleware/validate.ts`**

```ts
import type { RequestHandler } from 'express';
import type { ZodSchema } from 'zod';
import { AppError } from '../utils/AppError.js';

export function validate(schema: ZodSchema): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      next(new AppError(400, result.error.issues.map((i) => i.message).join('; ')));
      return;
    }
    req.body = result.data;
    next();
  };
}
```

- [ ] **Step 6: Run tests to verify they pass**

Run: `npm test` → PASS.

- [ ] **Step 7: Commit**

```bash
git add server/src/utils/AppError.ts server/src/middleware/errorHandler.ts server/src/middleware/errorHandler.test.ts server/src/middleware/validate.ts server/src/middleware/validate.test.ts
git commit -m "Add centralized error handling and zod request validation"
```

---

## Task 5: Auth service, routes, and requireAuth middleware

**Files:**
- Create: `server/src/services/auth.service.ts`
- Create: `server/src/services/auth.service.test.ts`
- Create: `server/src/controllers/auth.controller.ts`
- Create: `server/src/routes/auth.routes.ts`
- Create: `server/src/middleware/requireAuth.ts`
- Create: `server/src/routes/auth.routes.test.ts`

**Interfaces:**
- Consumes: `createDb`, `adminUsers` (Task 2); `hashPassword`, `verifyPassword`, `signAdminToken`, `verifyAdminToken` (Task 3); `AppError`, `errorHandler`, `validate` (Task 4).
- Produces: `authService.login(db, email, password): Promise<{ token: string; email: string }>` (throws `AppError(401, ...)` on failure); `authRouter` (Express router) mounted at `/api/admin` with `POST /login`, `POST /logout`, `GET /me`; `requireAuth: express.RequestHandler` that reads the `admin_token` cookie, verifies it, and attaches `req.admin = { sub, email }`, else calls `next(new AppError(401, 'Unauthorized'))`. Later tasks import `requireAuth` from `server/src/middleware/requireAuth.ts` to protect admin routes.

- [ ] **Step 1: Write failing test for the auth service**

```ts
// server/src/services/auth.service.test.ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test` → FAIL (`auth.service.ts` missing).

- [ ] **Step 3: Implement `server/src/services/auth.service.ts`**

```ts
import { eq } from 'drizzle-orm';
import type { Database } from '../db/client.js';
import { adminUsers } from '../db/schema.js';
import { verifyPassword } from '../utils/password.js';
import { signAdminToken } from '../utils/jwt.js';
import { AppError } from '../utils/AppError.js';

export async function login(db: Database, email: string, password: string) {
  const [user] = await db.select().from(adminUsers).where(eq(adminUsers.email, email)).limit(1);
  if (!user) {
    throw new AppError(401, 'Invalid email or password');
  }
  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    throw new AppError(401, 'Invalid email or password');
  }
  const token = signAdminToken({ sub: user.id, email: user.email });
  return { token, email: user.email };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test` → PASS.

- [ ] **Step 5: Implement `server/src/middleware/requireAuth.ts`**

```ts
import type { RequestHandler } from 'express';
import { verifyAdminToken } from '../utils/jwt.js';
import { AppError } from '../utils/AppError.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      admin?: { sub: number; email: string };
    }
  }
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  const token = req.cookies?.admin_token;
  if (!token) {
    next(new AppError(401, 'Unauthorized'));
    return;
  }
  try {
    req.admin = verifyAdminToken(token);
    next();
  } catch {
    next(new AppError(401, 'Unauthorized'));
  }
};
```

- [ ] **Step 6: Implement `server/src/controllers/auth.controller.ts`**

```ts
import type { Request, Response } from 'express';
import type { Database } from '../db/client.js';
import { login } from '../services/auth.service.js';

const COOKIE_NAME = 'admin_token';
const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export function createAuthController(db: Database) {
  return {
    async login(req: Request, res: Response) {
      const { email, password } = req.body as { email: string; password: string };
      const result = await login(db, email, password);
      res.cookie(COOKIE_NAME, result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: COOKIE_MAX_AGE_MS,
      });
      res.json({ email: result.email });
    },

    logout(_req: Request, res: Response) {
      res.clearCookie(COOKIE_NAME);
      res.status(204).send();
    },

    me(req: Request, res: Response) {
      res.json({ email: req.admin?.email });
    },
  };
}
```

- [ ] **Step 7: Implement `server/src/routes/auth.routes.ts`**

```ts
import { Router } from 'express';
import { z } from 'zod';
import type { Database } from '../db/client.js';
import { createAuthController } from '../controllers/auth.controller.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/requireAuth.js';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export function createAuthRouter(db: Database) {
  const router = Router();
  const controller = createAuthController(db);

  router.post('/login', validate(loginSchema), (req, res, next) => {
    controller.login(req, res).catch(next);
  });
  router.post('/logout', controller.logout);
  router.get('/me', requireAuth, controller.me);

  return router;
}
```

- [ ] **Step 8: Write and run the route-level test**

```ts
// server/src/routes/auth.routes.test.ts
import { describe, it, expect, beforeAll } from 'vitest';
import express from 'express';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { pushSchema } from '../db/push.js';
import { adminUsers } from '../db/schema.js';
import { hashPassword } from '../utils/password.js';
import { createAuthRouter } from './auth.routes.js';
import { errorHandler } from '../middleware/errorHandler.js';
import type { Database } from '../db/client.js';

describe('auth routes', () => {
  let app: express.Express;

  beforeAll(async () => {
    const { db } = await pushSchema(':memory:');
    const typedDb = db as unknown as Database;
    await typedDb.insert(adminUsers).values({
      email: 'admin@example.com',
      passwordHash: await hashPassword('correct-password'),
    });

    app = express();
    app.use(express.json());
    app.use(cookieParser());
    app.use('/api/admin', createAuthRouter(typedDb));
    app.use(errorHandler);
  });

  it('logs in with correct credentials and sets a cookie', async () => {
    const res = await request(app)
      .post('/api/admin/login')
      .send({ email: 'admin@example.com', password: 'correct-password' });
    expect(res.status).toBe(200);
    expect(res.headers['set-cookie']?.[0]).toContain('admin_token=');
  });

  it('rejects bad credentials with 401', async () => {
    const res = await request(app)
      .post('/api/admin/login')
      .send({ email: 'admin@example.com', password: 'wrong' });
    expect(res.status).toBe(401);
  });

  it('rejects /me without a cookie', async () => {
    const res = await request(app).get('/api/admin/me');
    expect(res.status).toBe(401);
  });

  it('allows /me with a valid cookie from login', async () => {
    const agent = request.agent(app);
    await agent.post('/api/admin/login').send({ email: 'admin@example.com', password: 'correct-password' });
    const res = await agent.get('/api/admin/me');
    expect(res.status).toBe(200);
    expect(res.body.email).toBe('admin@example.com');
  });
});
```

Add `cookie-parser` types usage is already in deps from Task 1. Run: `npm test` → PASS once files above exist.

- [ ] **Step 9: Commit**

```bash
git add server/src/services/auth.service.ts server/src/services/auth.service.test.ts server/src/controllers/auth.controller.ts server/src/routes/auth.routes.ts server/src/routes/auth.routes.test.ts server/src/middleware/requireAuth.ts
git commit -m "Add admin auth service, routes, and requireAuth middleware"
```

---

## Task 6: App wiring and health check

**Files:**
- Create: `server/src/app.ts`
- Create: `server/src/routes/index.ts`
- Create: `server/src/app.test.ts`
- Modify: `server/src/index.ts`

**Interfaces:**
- Consumes: `createDb` (Task 2), `createAuthRouter` (Task 5), `errorHandler` (Task 4), `env` (Task 1).
- Produces: `createApp(db: Database): express.Express` from `server/src/app.ts`; `createApiRouter(db: Database): express.Router` from `server/src/routes/index.ts` — every later resource task adds its router into this file's `createApiRouter`, so this is the one file every subsequent task modifies.

- [ ] **Step 1: Write failing test**

```ts
// server/src/app.test.ts
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { pushSchema } from './db/push.js';
import { createApp } from './app.js';
import type { Database } from './db/client.js';

describe('app', () => {
  it('responds to a health check', async () => {
    const { db } = await pushSchema(':memory:');
    const app = createApp(db as unknown as Database);
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('returns 404 for an unknown route', async () => {
    const { db } = await pushSchema(':memory:');
    const app = createApp(db as unknown as Database);
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test` → FAIL.

- [ ] **Step 3: Implement `server/src/routes/index.ts`**

```ts
import { Router } from 'express';
import type { Database } from '../db/client.js';
import { createAuthRouter } from './auth.routes.js';

export function createApiRouter(db: Database) {
  const router = Router();

  router.get('/health', (_req, res) => res.json({ status: 'ok' }));
  router.use('/admin', createAuthRouter(db));

  return router;
}
```

- [ ] **Step 4: Implement `server/src/app.ts`**

```ts
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { AppError } from './utils/AppError.js';
import { errorHandler } from './middleware/errorHandler.js';
import { createApiRouter } from './routes/index.js';
import { env } from './config/env.js';
import type { Database } from './db/client.js';

export function createApp(db: Database) {
  const app = express();

  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(express.json());
  app.use(cookieParser());

  app.use('/api', createApiRouter(db));

  app.use((_req, _res, next) => next(new AppError(404, 'Not found')));
  app.use(errorHandler);

  return app;
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npm test` → PASS.

- [ ] **Step 6: Replace `server/src/index.ts`**

```ts
import { createDb } from './db/client.js';
import { createApp } from './app.js';
import { env } from './config/env.js';

const db = createDb(env.DATABASE_URL);
const app = createApp(db);

app.listen(env.PORT, () => {
  console.log(`Server listening on port ${env.PORT}`);
});
```

- [ ] **Step 7: Commit**

```bash
git add server/src/app.ts server/src/routes/index.ts server/src/app.test.ts server/src/index.ts
git commit -m "Wire Express app with health check and central router"
```

---

## Task 7: Admin seed script with real resume content

**Files:**
- Create: `server/src/db/seed.ts`
- Create: `server/src/db/seed.test.ts`

**Interfaces:**
- Consumes: all table exports from Task 2, `hashPassword` from Task 3, `env` from Task 1.
- Produces: `seed(db: Database): Promise<void>` — idempotent (safe to re-run; upserts the singleton rows, skips inserting duplicate list rows if already present).

- [ ] **Step 1: Write failing test**

```ts
// server/src/db/seed.test.ts
import { describe, it, expect } from 'vitest';
import { pushSchema } from './push.js';
import { seed } from './seed.js';
import { adminUsers, profile, experiences, projects, skills, siteSettings } from './schema.js';
import type { Database } from './client.js';

describe('seed', () => {
  it('populates the database with real content and is idempotent', async () => {
    const { db } = await pushSchema(':memory:');
    const typedDb = db as unknown as Database;

    await seed(typedDb);
    await seed(typedDb); // second run must not duplicate rows

    const admins = await typedDb.select().from(adminUsers);
    expect(admins).toHaveLength(1);

    const profileRows = await typedDb.select().from(profile);
    expect(profileRows).toHaveLength(1);
    expect(profileRows[0].name).toBe('Pragati Prabhu');

    const experienceRows = await typedDb.select().from(experiences);
    expect(experienceRows).toHaveLength(3);
    expect(experienceRows.map((e) => e.company)).toEqual(
      expect.arrayContaining(['Akni Ai Private Limited', 'Rytsense Technology', 'Footprynt']),
    );

    const projectRows = await typedDb.select().from(projects);
    expect(projectRows).toHaveLength(2);

    const skillRows = await typedDb.select().from(skills);
    expect(skillRows.length).toBeGreaterThan(10);

    const settingsRows = await typedDb.select().from(siteSettings);
    expect(settingsRows).toHaveLength(1);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test` → FAIL (`seed.ts` missing).

- [ ] **Step 3: Implement `server/src/db/seed.ts`**

```ts
import { eq, count } from 'drizzle-orm';
import type { Database } from './client.js';
import {
  adminUsers, profile, socialLinks, experiences, projects, skills, education, siteSettings,
} from './schema.js';
import { hashPassword } from '../utils/password.js';
import { env } from '../config/env.js';

async function seedAdmin(db: Database) {
  const [existing] = await db.select().from(adminUsers).where(eq(adminUsers.email, env.ADMIN_EMAIL)).limit(1);
  if (existing) return;
  await db.insert(adminUsers).values({
    email: env.ADMIN_EMAIL,
    passwordHash: await hashPassword(env.ADMIN_PASSWORD),
  });
}

async function seedProfile(db: Database) {
  const [{ value }] = await db.select({ value: count() }).from(profile);
  if (value > 0) return;
  await db.insert(profile).values({
    name: 'Pragati Prabhu',
    title: 'Full Stack Developer',
    intro:
      'Full-stack engineer building production systems across React, Java/Spring Boot, Python, and Node — currently exploring how generative AI reshapes the products we build.',
    aboutText:
      'I build end-to-end products: React and TypeScript on the frontend, Java/Spring Boot, Node/Express, and Python (Flask) on the backend, across MySQL, PostgreSQL, and MongoDB. My recent work spans healthcare workflow systems and a multi-modal generative AI platform — I care about shipping software that is fast, well-structured, and genuinely useful.',
    profileImageUrl: null,
    resumeUrl: null,
  });
}

async function seedSocialLinks(db: Database) {
  const [{ value }] = await db.select({ value: count() }).from(socialLinks);
  if (value > 0) return;
  await db.insert(socialLinks).values([
    { platform: 'github', url: 'https://github.com/pragatiprabhu24', sortOrder: 1 },
    { platform: 'linkedin', url: 'https://www.linkedin.com/in/pragati-prabhu-b3a4b51b2/', sortOrder: 2 },
    { platform: 'email', url: 'mailto:pragatiprabhu9@gmail.com', sortOrder: 3 },
  ]);
}

async function seedExperiences(db: Database) {
  const [{ value }] = await db.select({ value: count() }).from(experiences);
  if (value > 0) return;
  await db.insert(experiences).values([
    {
      company: 'Akni Ai Private Limited',
      position: 'Associate Software Engineer',
      location: '',
      startDate: '2024-12',
      endDate: null,
      description:
        'Building product features across the stack, contributing to systems that apply generative AI to real workflows.',
      technologies: JSON.stringify(['React', 'TypeScript', 'Node.js']),
      highlights: JSON.stringify([]),
      sortOrder: 1,
    },
    {
      company: 'Rytsense Technology',
      position: 'Full Stack Developer',
      location: '',
      startDate: '2024-02',
      endDate: '2024-11',
      description: 'Delivered full-stack features across frontend and backend systems.',
      technologies: JSON.stringify(['React', 'Node.js', 'Express']),
      highlights: JSON.stringify([]),
      sortOrder: 2,
    },
    {
      company: 'Footprynt',
      position: 'Software Developer',
      location: '',
      startDate: '2022-11',
      endDate: '2024-01',
      description: 'Developed and maintained core application features as part of the engineering team.',
      technologies: JSON.stringify(['React', 'Java', 'Spring Boot']),
      highlights: JSON.stringify([]),
      sortOrder: 3,
    },
  ]);
}

async function seedProjects(db: Database) {
  const [{ value }] = await db.select({ value: count() }).from(projects);
  if (value > 0) return;
  await db.insert(projects).values([
    {
      name: 'Hospital Management System',
      slug: 'hospital-management-system',
      description:
        'A healthcare workflow platform covering patient records, appointment scheduling, billing, and reporting.',
      detailedDescription:
        'Built to streamline core hospital operations — patient record management, appointment scheduling, billing, and reporting — with a React frontend and a Java Spring Boot backend backed by PostgreSQL.',
      technologies: JSON.stringify(['React.js', 'Java Spring Boot', 'PostgreSQL']),
      category: 'Healthcare',
      images: JSON.stringify([]),
      githubUrl: null,
      liveUrl: null,
      featured: true,
      sortOrder: 1,
    },
    {
      name: 'GenAI Playground',
      slug: 'genai-playground',
      description: 'A multi-modal AI platform for chat, document/media chat, image generation, and research.',
      detailedDescription:
        'A multi-modal AI platform supporting text chat, media/document chat, image generation, web search, and deep research across multiple AI models, with context retention, personalized settings, and an administration panel. Built with a React frontend, Python Flask backend, and MySQL.',
      technologies: JSON.stringify(['React.js', 'Python Flask', 'MySQL']),
      category: 'Generative AI',
      images: JSON.stringify([]),
      githubUrl: null,
      liveUrl: null,
      featured: true,
      sortOrder: 2,
    },
  ]);
}

async function seedSkills(db: Database) {
  const [{ value }] = await db.select({ value: count() }).from(skills);
  if (value > 0) return;
  const frontend = ['React.js', 'Next.js', 'Redux', 'JavaScript', 'TypeScript', 'HTML', 'CSS', 'Bootstrap', 'Tailwind CSS', 'Material UI'];
  const backend = ['Node.js', 'Express.js', 'Java', 'Spring Boot', 'Python', 'Flask', 'FastAPI'];
  const databases = ['MySQL', 'PostgreSQL', 'MongoDB'];
  const devops = ['Docker', 'GitHub'];

  const rows = [
    ...frontend.map((name, i) => ({ name, category: 'Frontend', level: 'proficient' as const, icon: 'code', sortOrder: i })),
    ...backend.map((name, i) => ({ name, category: 'Backend', level: 'proficient' as const, icon: 'server', sortOrder: i })),
    ...databases.map((name, i) => ({ name, category: 'Databases', level: 'proficient' as const, icon: 'database', sortOrder: i })),
    ...devops.map((name, i) => ({ name, category: 'DevOps & Tools', level: 'familiar' as const, icon: 'wrench', sortOrder: i })),
  ];
  await db.insert(skills).values(rows);
}

async function seedEducation(db: Database) {
  const [{ value }] = await db.select({ value: count() }).from(education);
  if (value > 0) return;
  await db.insert(education).values({
    institution: '[Add your institution name in the admin panel]',
    degree: 'B.Tech, Computer Science',
    startDate: '',
    endDate: '',
    description: 'Placeholder — update with real dates and details via the admin panel.',
    sortOrder: 1,
  });
}

async function seedSiteSettings(db: Database) {
  const [{ value }] = await db.select({ value: count() }).from(siteSettings);
  if (value > 0) return;
  await db.insert(siteSettings).values({
    heroHeadline: 'Pragati Prabhu',
    heroSubtext: 'Full Stack Developer building end-to-end products across React, Java, Python, and Node.',
    themeMode: 'dark',
    accentColor: '#7C6FF5',
    fontHeading: 'sora',
    fontBody: 'inter',
    seoTitle: 'Pragati Prabhu — Full Stack Developer',
    seoDescription:
      'Portfolio of Pragati Prabhu, a full-stack developer working across React, Java/Spring Boot, Python, and Node, with a focus on generative AI products.',
    ogImageUrl: null,
  });
}

export async function seed(db: Database) {
  await seedAdmin(db);
  await seedProfile(db);
  await seedSocialLinks(db);
  await seedExperiences(db);
  await seedProjects(db);
  await seedSkills(db);
  await seedEducation(db);
  await seedSiteSettings(db);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { createDb } = await import('./client.js');
  const db = createDb(env.DATABASE_URL);
  await seed(db);
  console.log('Seed complete.');
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test` → PASS.

- [ ] **Step 5: Commit**

```bash
git add server/src/db/seed.ts server/src/db/seed.test.ts
git commit -m "Add idempotent seed script with real resume content"
```

---

## Task 8: Generic CRUD resource factory

Every remaining content resource (social links, experiences, projects, skills, education) follows the identical public-list / admin-create / admin-update / admin-delete shape. Rather than duplicating that shape five times, this task builds one generic factory and Task 9 applies it per resource — this keeps each resource task small and consistent.

**Files:**
- Create: `server/src/utils/crudRouter.ts`
- Create: `server/src/utils/crudRouter.test.ts`

**Interfaces:**
- Consumes: `Database` (Task 2), `AppError` (Task 4), `validate` (Task 4), `requireAuth` (Task 5).
- Produces: `createCrudRouter<T extends SQLiteTable>(opts: { db: Database; table: T; createSchema: ZodSchema; updateSchema: ZodSchema; orderBy?: Column }): express.Router` — mounts `GET /` (public list), `POST /` (admin create), `PUT /:id` (admin update), `DELETE /:id` (admin delete). Later tasks mount this at both a public path (`GET` only, via a second call or reuse) and an admin path.

- [ ] **Step 1: Write failing test**

```ts
// server/src/utils/crudRouter.test.ts
import { describe, it, expect, beforeAll } from 'vitest';
import express from 'express';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { z } from 'zod';
import { pushSchema } from '../db/push.js';
import { socialLinks } from '../db/schema.js';
import { createCrudRouter } from './crudRouter.js';
import { errorHandler } from '../middleware/errorHandler.js';
import { signAdminToken } from './jwt.js';
import type { Database } from '../db/client.js';

describe('createCrudRouter', () => {
  let app: express.Express;
  let token: string;

  beforeAll(async () => {
    const { db } = await pushSchema(':memory:');
    const typedDb = db as unknown as Database;
    token = signAdminToken({ sub: 1, email: 'admin@example.com' });

    const createSchema = z.object({ platform: z.string().min(1), url: z.string().url(), sortOrder: z.number().default(0) });
    const updateSchema = createSchema.partial();

    app = express();
    app.use(express.json());
    app.use(cookieParser());
    app.use('/social-links', createCrudRouter({ db: typedDb, table: socialLinks, createSchema, updateSchema }));
    app.use(errorHandler);
  });

  it('lists publicly with no auth', async () => {
    const res = await request(app).get('/social-links');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('rejects create without auth', async () => {
    const res = await request(app).post('/social-links').send({ platform: 'x', url: 'https://x.com' });
    expect(res.status).toBe(401);
  });

  it('creates, updates, and deletes with auth', async () => {
    const create = await request(app)
      .post('/social-links')
      .set('Cookie', [`admin_token=${token}`])
      .send({ platform: 'twitter', url: 'https://twitter.com/x' });
    expect(create.status).toBe(201);
    const id = create.body.id;

    const update = await request(app)
      .put(`/social-links/${id}`)
      .set('Cookie', [`admin_token=${token}`])
      .send({ platform: 'x' });
    expect(update.status).toBe(200);
    expect(update.body.platform).toBe('x');

    const del = await request(app).delete(`/social-links/${id}`).set('Cookie', [`admin_token=${token}`]);
    expect(del.status).toBe(204);

    const list = await request(app).get('/social-links');
    expect(list.body).toEqual([]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test` → FAIL (`crudRouter.ts` missing).

- [ ] **Step 3: Implement `server/src/utils/crudRouter.ts`**

```ts
import { Router } from 'express';
import { eq, asc, type SQLiteTable } from 'drizzle-orm/sqlite-core';
import type { AnyColumn } from 'drizzle-orm';
import type { ZodSchema } from 'zod';
import type { Database } from '../db/client.js';
import { AppError } from './AppError.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/requireAuth.js';

interface CrudOptions {
  db: Database;
  table: SQLiteTable & { id: AnyColumn; sortOrder?: AnyColumn };
  createSchema: ZodSchema;
  updateSchema: ZodSchema;
}

export function createCrudRouter({ db, table, createSchema, updateSchema }: CrudOptions) {
  const router = Router();

  router.get('/', async (_req, res) => {
    const orderColumn = table.sortOrder ?? table.id;
    const rows = await db.select().from(table as never).orderBy(asc(orderColumn));
    res.json(rows);
  });

  router.post('/', requireAuth, validate(createSchema), async (req, res) => {
    const [row] = await db.insert(table as never).values(req.body).returning();
    res.status(201).json(row);
  });

  router.put('/:id', requireAuth, validate(updateSchema), async (req, res) => {
    const id = Number(req.params.id);
    const [row] = await db
      .update(table as never)
      .set(req.body)
      .where(eq(table.id, id))
      .returning();
    if (!row) throw new AppError(404, 'Not found');
    res.json(row);
  });

  router.delete('/:id', requireAuth, async (req, res) => {
    const id = Number(req.params.id);
    const deleted = await db.delete(table as never).where(eq(table.id, id)).returning();
    if (deleted.length === 0) throw new AppError(404, 'Not found');
    res.status(204).send();
  });

  return router;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test` → PASS.

- [ ] **Step 5: Commit**

```bash
git add server/src/utils/crudRouter.ts server/src/utils/crudRouter.test.ts
git commit -m "Add generic CRUD router factory for list-style resources"
```

---

## Task 9: Mount social links, experiences, skills, and education resources

**Files:**
- Create: `server/src/routes/socialLinks.routes.ts`
- Create: `server/src/routes/experiences.routes.ts`
- Create: `server/src/routes/skills.routes.ts`
- Create: `server/src/routes/education.routes.ts`
- Modify: `server/src/routes/index.ts`
- Create: `server/src/routes/resources.routes.test.ts`

**Interfaces:**
- Consumes: `createCrudRouter` (Task 8), tables from Task 2.
- Produces: for each resource, a public router mounted at `/api/<resource>` (GET only, from the same `createCrudRouter` instance) and admin mutation routes mounted at `/api/admin/<resource>`. Both mount points point at **one shared router instance per resource** — mounting the same router twice is safe since its own methods gate public vs. auth internally, but per spec §4 the public prefix must only ever receive `GET`; the admin prefix is where `POST/PUT/DELETE` are meant to be called against. Both mounts exist so the frontend can call `GET /api/experiences` (public) while the admin UI calls `POST /api/admin/experiences` (both routes on the same router work at either prefix, but only the intended verbs are used at each).

- [ ] **Step 1: Create each resource's route module**

```ts
// server/src/routes/socialLinks.routes.ts
import { z } from 'zod';
import { socialLinks } from '../db/schema.js';
import { createCrudRouter } from '../utils/crudRouter.js';
import type { Database } from '../db/client.js';

const createSchema = z.object({
  platform: z.string().min(1),
  url: z.string().url(),
  sortOrder: z.number().int().default(0),
});
const updateSchema = createSchema.partial();

export function createSocialLinksRouter(db: Database) {
  return createCrudRouter({ db, table: socialLinks, createSchema, updateSchema });
}
```

```ts
// server/src/routes/experiences.routes.ts
import { z } from 'zod';
import { experiences } from '../db/schema.js';
import { createCrudRouter } from '../utils/crudRouter.js';
import type { Database } from '../db/client.js';

const createSchema = z.object({
  company: z.string().min(1),
  position: z.string().min(1),
  location: z.string().default(''),
  startDate: z.string().min(1),
  endDate: z.string().nullable().default(null),
  description: z.string().min(1),
  technologies: z.string().default('[]'),
  highlights: z.string().default('[]'),
  sortOrder: z.number().int().default(0),
});
const updateSchema = createSchema.partial();

export function createExperiencesRouter(db: Database) {
  return createCrudRouter({ db, table: experiences, createSchema, updateSchema });
}
```

```ts
// server/src/routes/skills.routes.ts
import { z } from 'zod';
import { skills } from '../db/schema.js';
import { createCrudRouter } from '../utils/crudRouter.js';
import type { Database } from '../db/client.js';

const createSchema = z.object({
  name: z.string().min(1),
  category: z.string().min(1),
  level: z.enum(['familiar', 'proficient', 'advanced']),
  icon: z.string().min(1),
  sortOrder: z.number().int().default(0),
});
const updateSchema = createSchema.partial();

export function createSkillsRouter(db: Database) {
  return createCrudRouter({ db, table: skills, createSchema, updateSchema });
}
```

```ts
// server/src/routes/education.routes.ts
import { z } from 'zod';
import { education } from '../db/schema.js';
import { createCrudRouter } from '../utils/crudRouter.js';
import type { Database } from '../db/client.js';

const createSchema = z.object({
  institution: z.string().min(1),
  degree: z.string().min(1),
  startDate: z.string().default(''),
  endDate: z.string().nullable().default(null),
  description: z.string().default(''),
  sortOrder: z.number().int().default(0),
});
const updateSchema = createSchema.partial();

export function createEducationRouter(db: Database) {
  return createCrudRouter({ db, table: education, createSchema, updateSchema });
}
```

- [ ] **Step 2: Modify `server/src/routes/index.ts`**

```ts
import { Router } from 'express';
import type { Database } from '../db/client.js';
import { createAuthRouter } from './auth.routes.js';
import { createSocialLinksRouter } from './socialLinks.routes.js';
import { createExperiencesRouter } from './experiences.routes.js';
import { createSkillsRouter } from './skills.routes.js';
import { createEducationRouter } from './education.routes.js';

export function createApiRouter(db: Database) {
  const router = Router();

  router.get('/health', (_req, res) => res.json({ status: 'ok' }));
  router.use('/admin', createAuthRouter(db));

  router.use('/social-links', createSocialLinksRouter(db));
  router.use('/admin/social-links', createSocialLinksRouter(db));

  router.use('/experiences', createExperiencesRouter(db));
  router.use('/admin/experiences', createExperiencesRouter(db));

  router.use('/skills', createSkillsRouter(db));
  router.use('/admin/skills', createSkillsRouter(db));

  router.use('/education', createEducationRouter(db));
  router.use('/admin/education', createEducationRouter(db));

  return router;
}
```

- [ ] **Step 3: Write and run the integration test**

```ts
// server/src/routes/resources.routes.test.ts
import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { pushSchema } from '../db/push.js';
import { createApp } from '../app.js';
import { signAdminToken } from '../utils/jwt.js';
import type { Database } from '../db/client.js';

describe('resource routes', () => {
  let app: ReturnType<typeof createApp>;
  let token: string;

  beforeAll(async () => {
    const { db } = await pushSchema(':memory:');
    app = createApp(db as unknown as Database);
    token = signAdminToken({ sub: 1, email: 'admin@example.com' });
  });

  it('creates and publicly lists an experience', async () => {
    await request(app)
      .post('/api/admin/experiences')
      .set('Cookie', [`admin_token=${token}`])
      .send({ company: 'Acme', position: 'Engineer', startDate: '2020-01', description: 'Worked there' })
      .expect(201);

    const res = await request(app).get('/api/experiences');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].company).toBe('Acme');
  });

  it('rejects unauthenticated writes to skills', async () => {
    await request(app)
      .post('/api/admin/skills')
      .send({ name: 'Rust', category: 'Backend', level: 'familiar', icon: 'code' })
      .expect(401);
  });
});
```

Run: `npm test` → PASS.

- [ ] **Step 4: Commit**

```bash
git add server/src/routes/socialLinks.routes.ts server/src/routes/experiences.routes.ts server/src/routes/skills.routes.ts server/src/routes/education.routes.ts server/src/routes/index.ts server/src/routes/resources.routes.test.ts
git commit -m "Mount social links, experiences, skills, and education CRUD routes"
```

---

## Task 10: Projects resource (slug-based, with slug utility)

**Files:**
- Create: `server/src/utils/slug.ts`
- Create: `server/src/utils/slug.test.ts`
- Create: `server/src/routes/projects.routes.ts`
- Create: `server/src/routes/projects.routes.test.ts`
- Modify: `server/src/routes/index.ts`

**Interfaces:**
- Consumes: `projects` table (Task 2), `createCrudRouter` pattern conventions (Task 8) — but projects needs a `GET /:slug` lookup the generic factory doesn't provide, so this router is hand-written rather than using `createCrudRouter`.
- Produces: `slugify(input: string): string`; public `GET /api/projects`, `GET /api/projects/:slug`; admin `POST/PUT/DELETE /api/admin/projects(/:id)`.

- [ ] **Step 1: Write and run the failing slug test, then implement**

```ts
// server/src/utils/slug.test.ts
import { describe, it, expect } from 'vitest';
import { slugify } from './slug.js';

describe('slugify', () => {
  it('lowercases and hyphenates', () => {
    expect(slugify('Hospital Management System')).toBe('hospital-management-system');
  });

  it('strips non-alphanumeric characters', () => {
    expect(slugify('GenAI Playground!')).toBe('genai-playground');
  });
});
```

```ts
// server/src/utils/slug.ts
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}
```

Run: `npm test` → PASS.

- [ ] **Step 2: Write failing test for the projects router**

```ts
// server/src/routes/projects.routes.test.ts
import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { pushSchema } from '../db/push.js';
import { createApp } from '../app.js';
import { signAdminToken } from '../utils/jwt.js';
import type { Database } from '../db/client.js';

describe('projects routes', () => {
  let app: ReturnType<typeof createApp>;
  let token: string;

  beforeAll(async () => {
    const { db } = await pushSchema(':memory:');
    app = createApp(db as unknown as Database);
    token = signAdminToken({ sub: 1, email: 'admin@example.com' });
  });

  it('creates a project with an auto-generated slug and fetches it by slug', async () => {
    const create = await request(app)
      .post('/api/admin/projects')
      .set('Cookie', [`admin_token=${token}`])
      .send({
        name: 'My New Project',
        description: 'short',
        detailedDescription: 'long',
        technologies: '[]',
        category: 'Web',
        images: '[]',
      });
    expect(create.status).toBe(201);
    expect(create.body.slug).toBe('my-new-project');

    const bySlug = await request(app).get('/api/projects/my-new-project');
    expect(bySlug.status).toBe(200);
    expect(bySlug.body.name).toBe('My New Project');
  });

  it('returns 404 for an unknown slug', async () => {
    await request(app).get('/api/projects/does-not-exist').expect(404);
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npm test` → FAIL.

- [ ] **Step 4: Implement `server/src/routes/projects.routes.ts`**

```ts
import { Router } from 'express';
import { eq, asc } from 'drizzle-orm';
import { z } from 'zod';
import { projects } from '../db/schema.js';
import { slugify } from '../utils/slug.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { AppError } from '../utils/AppError.js';
import type { Database } from '../db/client.js';

const createSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  detailedDescription: z.string().min(1),
  technologies: z.string().default('[]'),
  category: z.string().min(1),
  images: z.string().default('[]'),
  githubUrl: z.string().url().nullable().default(null),
  liveUrl: z.string().url().nullable().default(null),
  featured: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
});
const updateSchema = createSchema.partial();

export function createProjectsRouter(db: Database) {
  const router = Router();

  router.get('/', async (_req, res) => {
    const rows = await db.select().from(projects).orderBy(asc(projects.sortOrder));
    res.json(rows);
  });

  router.get('/:slug', async (req, res) => {
    const [row] = await db.select().from(projects).where(eq(projects.slug, req.params.slug)).limit(1);
    if (!row) throw new AppError(404, 'Project not found');
    res.json(row);
  });

  router.post('/', requireAuth, validate(createSchema), async (req, res) => {
    const [row] = await db
      .insert(projects)
      .values({ ...req.body, slug: slugify(req.body.name as string) })
      .returning();
    res.status(201).json(row);
  });

  router.put('/:id', requireAuth, validate(updateSchema), async (req, res) => {
    const id = Number(req.params.id);
    const update = { ...req.body } as Record<string, unknown>;
    if (typeof update.name === 'string') {
      update.slug = slugify(update.name);
    }
    const [row] = await db.update(projects).set(update).where(eq(projects.id, id)).returning();
    if (!row) throw new AppError(404, 'Not found');
    res.json(row);
  });

  router.delete('/:id', requireAuth, async (req, res) => {
    const id = Number(req.params.id);
    const deleted = await db.delete(projects).where(eq(projects.id, id)).returning();
    if (deleted.length === 0) throw new AppError(404, 'Not found');
    res.status(204).send();
  });

  return router;
}
```

Note: the admin mount uses the same router, so `GET /api/admin/projects/:slug` also works, but the frontend is only expected to call the public prefix for reads.

- [ ] **Step 5: Modify `server/src/routes/index.ts`** — add:

```ts
import { createProjectsRouter } from './projects.routes.js';
// ...inside createApiRouter, alongside the other resources:
router.use('/projects', createProjectsRouter(db));
router.use('/admin/projects', createProjectsRouter(db));
```

- [ ] **Step 6: Run test to verify it passes**

Run: `npm test` → PASS.

- [ ] **Step 7: Commit**

```bash
git add server/src/utils/slug.ts server/src/utils/slug.test.ts server/src/routes/projects.routes.ts server/src/routes/projects.routes.test.ts server/src/routes/index.ts
git commit -m "Add slug-based projects resource"
```

---

## Task 11: Profile and site settings (singleton resources)

**Files:**
- Create: `server/src/routes/profile.routes.ts`
- Create: `server/src/routes/settings.routes.ts`
- Create: `server/src/utils/contrast.ts`
- Create: `server/src/utils/contrast.test.ts`
- Create: `server/src/routes/singletons.routes.test.ts`
- Modify: `server/src/routes/index.ts`

**Interfaces:**
- Consumes: `profile`, `siteSettings` tables (Task 2).
- Produces: `meetsContrastMinimum(hexA: string, hexB: string): boolean`; public `GET /api/profile`, `GET /api/settings`; admin `PUT /api/admin/profile`, `PUT /api/admin/settings` (rejects an `accentColor` that fails contrast against the resolved background for `themeMode`).

- [ ] **Step 1: Write and run failing contrast test, then implement**

```ts
// server/src/utils/contrast.test.ts
import { describe, it, expect } from 'vitest';
import { meetsContrastMinimum } from './contrast.js';

describe('meetsContrastMinimum', () => {
  it('accepts a high-contrast pair', () => {
    expect(meetsContrastMinimum('#7C6FF5', '#0B0B0E')).toBe(true);
  });

  it('rejects a near-identical pair', () => {
    expect(meetsContrastMinimum('#0B0B0E', '#0C0C0F')).toBe(false);
  });
});
```

```ts
// server/src/utils/contrast.ts
function relativeLuminance(hex: string): number {
  const normalized = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(normalized.slice(i, i + 2), 16) / 255);
  const toLinear = (channel: number) =>
    channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  const [rl, gl, bl] = [r, g, b].map(toLinear);
  return 0.2126 * rl + 0.7152 * gl + 0.0722 * bl;
}

export function meetsContrastMinimum(hexA: string, hexB: string, minRatio = 3): boolean {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const [lighter, darker] = lumA > lumB ? [lumA, lumB] : [lumB, lumA];
  const ratio = (lighter + 0.05) / (darker + 0.05);
  return ratio >= minRatio;
}
```

Run: `npm test` → PASS.

- [ ] **Step 2: Implement `server/src/routes/profile.routes.ts`**

```ts
import { Router } from 'express';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { profile } from '../db/schema.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { AppError } from '../utils/AppError.js';
import type { Database } from '../db/client.js';

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  title: z.string().min(1).optional(),
  intro: z.string().min(1).optional(),
  aboutText: z.string().min(1).optional(),
  profileImageUrl: z.string().url().nullable().optional(),
  resumeUrl: z.string().url().nullable().optional(),
});

export function createProfileRouter(db: Database) {
  const router = Router();

  router.get('/', async (_req, res) => {
    const [row] = await db.select().from(profile).limit(1);
    if (!row) throw new AppError(404, 'Profile not set');
    res.json(row);
  });

  router.put('/', requireAuth, validate(updateSchema), async (req, res) => {
    const [existing] = await db.select().from(profile).limit(1);
    if (!existing) throw new AppError(404, 'Profile not set');
    const [row] = await db.update(profile).set(req.body).where(eq(profile.id, existing.id)).returning();
    res.json(row);
  });

  return router;
}
```

- [ ] **Step 3: Implement `server/src/routes/settings.routes.ts`**

```ts
import { Router } from 'express';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { siteSettings } from '../db/schema.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { AppError } from '../utils/AppError.js';
import { meetsContrastMinimum } from '../utils/contrast.js';
import type { Database } from '../db/client.js';

const FONT_OPTIONS = ['sora', 'space-grotesk', 'clash-display', 'inter', 'ibm-plex-sans', 'jetbrains-mono'] as const;

const updateSchema = z.object({
  heroHeadline: z.string().min(1).optional(),
  heroSubtext: z.string().min(1).optional(),
  themeMode: z.enum(['dark', 'light']).optional(),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  fontHeading: z.enum(FONT_OPTIONS).optional(),
  fontBody: z.enum(FONT_OPTIONS).optional(),
  seoTitle: z.string().min(1).optional(),
  seoDescription: z.string().min(1).optional(),
  ogImageUrl: z.string().url().nullable().optional(),
});

export function createSettingsRouter(db: Database) {
  const router = Router();

  router.get('/', async (_req, res) => {
    const [row] = await db.select().from(siteSettings).limit(1);
    if (!row) throw new AppError(404, 'Settings not set');
    res.json(row);
  });

  router.put('/', requireAuth, validate(updateSchema), async (req, res) => {
    const [existing] = await db.select().from(siteSettings).limit(1);
    if (!existing) throw new AppError(404, 'Settings not set');

    const themeMode = req.body.themeMode ?? existing.themeMode;
    const accentColor = req.body.accentColor ?? existing.accentColor;
    const background = themeMode === 'dark' ? '#0B0B0E' : '#F2F1ED';
    if (!meetsContrastMinimum(accentColor, background)) {
      throw new AppError(400, 'Accent color does not have enough contrast against the selected theme background');
    }

    const [row] = await db.update(siteSettings).set(req.body).where(eq(siteSettings.id, existing.id)).returning();
    res.json(row);
  });

  return router;
}
```

- [ ] **Step 4: Modify `server/src/routes/index.ts`** — add:

```ts
import { createProfileRouter } from './profile.routes.js';
import { createSettingsRouter } from './settings.routes.js';
// ...inside createApiRouter:
router.use('/profile', createProfileRouter(db));
router.use('/admin/profile', createProfileRouter(db));
router.use('/settings', createSettingsRouter(db));
router.use('/admin/settings', createSettingsRouter(db));
```

- [ ] **Step 5: Write and run integration test**

```ts
// server/src/routes/singletons.routes.test.ts
import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { pushSchema } from '../db/push.js';
import { seed } from '../db/seed.js';
import { createApp } from '../app.js';
import { signAdminToken } from '../utils/jwt.js';
import type { Database } from '../db/client.js';

describe('profile and settings routes', () => {
  let app: ReturnType<typeof createApp>;
  let token: string;

  beforeAll(async () => {
    const { db } = await pushSchema(':memory:');
    const typedDb = db as unknown as Database;
    await seed(typedDb);
    app = createApp(typedDb);
    token = signAdminToken({ sub: 1, email: 'admin@example.com' });
  });

  it('reads the seeded profile publicly', async () => {
    const res = await request(app).get('/api/profile');
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Pragati Prabhu');
  });

  it('updates settings with a valid accent color', async () => {
    const res = await request(app)
      .put('/api/admin/settings')
      .set('Cookie', [`admin_token=${token}`])
      .send({ accentColor: '#00FF00' });
    expect(res.status).toBe(200);
  });

  it('rejects a low-contrast accent color', async () => {
    const res = await request(app)
      .put('/api/admin/settings')
      .set('Cookie', [`admin_token=${token}`])
      .send({ accentColor: '#0C0C0F' });
    expect(res.status).toBe(400);
  });
});
```

Run: `npm test` → PASS.

- [ ] **Step 6: Commit**

```bash
git add server/src/routes/profile.routes.ts server/src/routes/settings.routes.ts server/src/utils/contrast.ts server/src/utils/contrast.test.ts server/src/routes/singletons.routes.test.ts server/src/routes/index.ts
git commit -m "Add profile and site settings routes with accent contrast validation"
```

---

## Task 12: Contact messages (public submit, admin manage) with rate limiting

**Files:**
- Create: `server/src/routes/contact.routes.ts`
- Create: `server/src/routes/contact.routes.test.ts`
- Modify: `server/src/routes/index.ts`

**Interfaces:**
- Consumes: `contactMessages` table (Task 2), `express-rate-limit`.
- Produces: `POST /api/contact` (public, rate-limited, honeypot field `website` must be empty), `GET /api/admin/messages`, `PATCH /api/admin/messages/:id/read`, `DELETE /api/admin/messages/:id`.

- [ ] **Step 1: Write failing test**

```ts
// server/src/routes/contact.routes.test.ts
import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { pushSchema } from '../db/push.js';
import { createApp } from '../app.js';
import { signAdminToken } from '../utils/jwt.js';
import type { Database } from '../db/client.js';

describe('contact routes', () => {
  let app: ReturnType<typeof createApp>;
  let token: string;

  beforeAll(async () => {
    const { db } = await pushSchema(':memory:');
    app = createApp(db as unknown as Database);
    token = signAdminToken({ sub: 1, email: 'admin@example.com' });
  });

  it('accepts a valid submission', async () => {
    const res = await request(app)
      .post('/api/contact')
      .send({ name: 'Jane', email: 'jane@example.com', subject: 'Hi', message: 'Hello there', website: '' });
    expect(res.status).toBe(201);
  });

  it('silently rejects a honeypot-filled submission', async () => {
    const res = await request(app)
      .post('/api/contact')
      .send({ name: 'Bot', email: 'bot@example.com', subject: 'Hi', message: 'Hello', website: 'http://spam.com' });
    expect(res.status).toBe(201); // looks successful to the bot, but is not persisted

    const list = await request(app).get('/api/admin/messages').set('Cookie', [`admin_token=${token}`]);
    expect(list.body.find((m: { email: string }) => m.email === 'bot@example.com')).toBeUndefined();
  });

  it('lets an admin list, mark read, and delete messages', async () => {
    await request(app)
      .post('/api/contact')
      .send({ name: 'Jane', email: 'jane2@example.com', subject: 'Hi', message: 'Hello there', website: '' });

    const list = await request(app).get('/api/admin/messages').set('Cookie', [`admin_token=${token}`]);
    const message = list.body.find((m: { email: string }) => m.email === 'jane2@example.com');
    expect(message.isRead).toBe(false);

    const marked = await request(app)
      .patch(`/api/admin/messages/${message.id}/read`)
      .set('Cookie', [`admin_token=${token}`]);
    expect(marked.body.isRead).toBe(true);

    await request(app).delete(`/api/admin/messages/${message.id}`).set('Cookie', [`admin_token=${token}`]).expect(204);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test` → FAIL.

- [ ] **Step 3: Implement `server/src/routes/contact.routes.ts`**

```ts
import { Router } from 'express';
import { z } from 'zod';
import { eq, desc } from 'drizzle-orm';
import rateLimit from 'express-rate-limit';
import { contactMessages } from '../db/schema.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { AppError } from '../utils/AppError.js';
import type { Database } from '../db/client.js';

const submitSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email(),
  subject: z.string().min(1).max(200),
  message: z.string().min(1).max(5000),
  website: z.string().max(0).or(z.literal('')).default(''), // honeypot: must stay empty
});

const contactRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
});

export function createContactRouter(db: Database) {
  const router = Router();

  router.post('/contact', contactRateLimiter, validate(submitSchema), async (req, res) => {
    const { website, ...body } = req.body as z.infer<typeof submitSchema>;
    if (!website) {
      await db.insert(contactMessages).values(body);
    }
    // Always return success so bots gain no signal from the honeypot check.
    res.status(201).json({ ok: true });
  });

  router.get('/admin/messages', requireAuth, async (_req, res) => {
    const rows = await db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt));
    res.json(rows);
  });

  router.patch('/admin/messages/:id/read', requireAuth, async (req, res) => {
    const id = Number(req.params.id);
    const [row] = await db.update(contactMessages).set({ isRead: true }).where(eq(contactMessages.id, id)).returning();
    if (!row) throw new AppError(404, 'Not found');
    res.json(row);
  });

  router.delete('/admin/messages/:id', requireAuth, async (req, res) => {
    const id = Number(req.params.id);
    const deleted = await db.delete(contactMessages).where(eq(contactMessages.id, id)).returning();
    if (deleted.length === 0) throw new AppError(404, 'Not found');
    res.status(204).send();
  });

  return router;
}
```

- [ ] **Step 4: Modify `server/src/routes/index.ts`** — add:

```ts
import { createContactRouter } from './contact.routes.js';
// ...inside createApiRouter (mounted at root '/' since the router defines full paths itself):
router.use('/', createContactRouter(db));
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npm test` → PASS.

- [ ] **Step 6: Commit**

```bash
git add server/src/routes/contact.routes.ts server/src/routes/contact.routes.test.ts server/src/routes/index.ts
git commit -m "Add rate-limited contact form endpoint with honeypot and admin message management"
```

---

## Task 13: Image upload endpoint

**Files:**
- Create: `server/src/routes/uploads.routes.ts`
- Create: `server/src/routes/uploads.routes.test.ts`
- Modify: `server/src/app.ts`
- Modify: `server/src/routes/index.ts`

**Interfaces:**
- Consumes: `multer`, `env.UPLOAD_DIR` (Task 1).
- Produces: `POST /api/admin/uploads` (auth, `multipart/form-data`, field name `file`) → `{ url: string }` where `url` is a path served statically from `/uploads/*`.

- [ ] **Step 1: Write failing test**

```ts
// server/src/routes/uploads.routes.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pushSchema } from '../db/push.js';
import { createApp } from '../app.js';
import { signAdminToken } from '../utils/jwt.js';
import type { Database } from '../db/client.js';

describe('uploads route', () => {
  let app: ReturnType<typeof createApp>;
  let token: string;
  let tmpDir: string;

  beforeAll(async () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'uploads-test-'));
    process.env.UPLOAD_DIR = tmpDir;
    const { db } = await pushSchema(':memory:');
    app = createApp(db as unknown as Database);
    token = signAdminToken({ sub: 1, email: 'admin@example.com' });
  });

  afterAll(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('rejects an unauthenticated upload', async () => {
    await request(app).post('/api/admin/uploads').attach('file', Buffer.from('fake'), 'test.png').expect(401);
  });

  it('accepts an authenticated image upload and returns a URL', async () => {
    const res = await request(app)
      .post('/api/admin/uploads')
      .set('Cookie', [`admin_token=${token}`])
      .attach('file', Buffer.from('fake-image-bytes'), 'test.png');
    expect(res.status).toBe(201);
    expect(res.body.url).toMatch(/^\/uploads\//);
  });

  it('rejects a non-image file', async () => {
    const res = await request(app)
      .post('/api/admin/uploads')
      .set('Cookie', [`admin_token=${token}`])
      .attach('file', Buffer.from('not an image'), 'test.txt');
    expect(res.status).toBe(400);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test` → FAIL.

- [ ] **Step 3: Implement `server/src/routes/uploads.routes.ts`**

```ts
import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
import { requireAuth } from '../middleware/requireAuth.js';
import { AppError } from '../utils/AppError.js';

const ALLOWED_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']);

function buildUpload(uploadDir: string) {
  const storage = multer.diskStorage({
    destination: uploadDir,
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  });

  return multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
        cb(new AppError(400, 'Only PNG, JPEG, WebP, or SVG images are allowed'));
        return;
      }
      cb(null, true);
    },
  });
}

export function createUploadsRouter(uploadDir: string) {
  const router = Router();
  const upload = buildUpload(uploadDir);

  router.post('/', requireAuth, (req, res, next) => {
    upload.single('file')(req, res, (err) => {
      if (err) {
        next(err instanceof AppError ? err : new AppError(400, 'Upload failed'));
        return;
      }
      if (!req.file) {
        next(new AppError(400, 'No file provided'));
        return;
      }
      res.status(201).json({ url: `/uploads/${req.file.filename}` });
    });
  });

  return router;
}
```

- [ ] **Step 4: Modify `server/src/app.ts`** — serve uploads statically and mount the router:

```ts
// add near the top of app.ts
import path from 'node:path';
import { createUploadsRouter } from './routes/uploads.routes.js';

// inside createApp, after cookieParser():
app.use('/uploads', express.static(path.resolve(env.UPLOAD_DIR)));
```

And in `server/src/routes/index.ts`, add:

```ts
import { createUploadsRouter } from './uploads.routes.js';
// inside createApiRouter:
router.use('/admin/uploads', createUploadsRouter(env.UPLOAD_DIR));
```

(`env` import already needed — add `import { env } from '../config/env.js';` to `routes/index.ts` if not already present.)

- [ ] **Step 5: Run test to verify it passes**

Run: `npm test` → PASS.

- [ ] **Step 6: Commit**

```bash
git add server/src/routes/uploads.routes.ts server/src/routes/uploads.routes.test.ts server/src/app.ts server/src/routes/index.ts
git commit -m "Add authenticated image upload endpoint with static serving"
```

---

## Task 14: Backend README, final verification, and manual smoke test

**Files:**
- Create: `server/README.md`
- Create: `server/data/.gitkeep`
- Create: `server/uploads/.gitkeep`
- Modify: root `.gitignore` (create if absent)

**Interfaces:** None — this task documents and verifies what Tasks 1–13 built.

- [ ] **Step 1: Create `.gitignore` entries** (create the file at repo root if it doesn't exist; otherwise append)

```
node_modules/
server/data/*.db
server/uploads/*
!server/uploads/.gitkeep
server/dist/
.env
server/.env
dist/
```

- [ ] **Step 2: Create placeholder files so empty dirs are tracked**

```bash
mkdir -p server/data server/uploads
touch server/data/.gitkeep server/uploads/.gitkeep
```

- [ ] **Step 3: Write `server/README.md`**

```markdown
# Portfolio Backend

Express + TypeScript API serving Pragati Prabhu's portfolio content and admin CMS.

## Setup

```bash
cd server
cp .env.example .env   # fill in JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run db:push
npm run db:seed
npm run dev
```

Server runs on `http://localhost:4000` by default.

## Scripts

- `npm run dev` — start with hot reload
- `npm run build` / `npm start` — production build and run
- `npm run typecheck` — `tsc --noEmit`
- `npm run lint` — ESLint
- `npm test` — vitest
- `npm run db:push` — create tables from the schema (dev/local; no migration history)
- `npm run db:seed` — idempotently seed the admin user and initial content

## API overview

Public (no auth): `GET /api/health`, `/api/profile`, `/api/social-links`, `/api/experiences`, `/api/projects`, `/api/projects/:slug`, `/api/skills`, `/api/education`, `/api/settings`, `POST /api/contact`.

Admin (requires `admin_token` cookie from `POST /api/admin/login`): `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/me`, full CRUD under `/api/admin/{social-links,experiences,projects,skills,education}`, `PUT /api/admin/profile`, `PUT /api/admin/settings`, `GET/PATCH/DELETE /api/admin/messages`, `POST /api/admin/uploads`.

## Production deployment

SQLite/libSQL local files don't survive most serverless deploys. Two supported paths:
1. **Long-running host** (Render, Railway, Fly.io) — mount a persistent volume for `server/data` and `server/uploads`, or
2. **Serverless** (Vercel functions) — point `DATABASE_URL` at a hosted libSQL/Turso database and swap `UPLOAD_DIR` handling for an object store (S3, Vercel Blob) — the upload route's storage strategy is isolated in `uploads.routes.ts` for exactly this swap.
```

- [ ] **Step 4: Run full verification**

Run (from `server/`): `npm run typecheck && npm run lint && npm test`
Expected: all three pass with zero errors.

- [ ] **Step 5: Manual smoke test**

Run: `npm run db:push && npm run db:seed && npm run dev`, then in another terminal:

```bash
curl http://localhost:4000/api/health
curl http://localhost:4000/api/profile
curl http://localhost:4000/api/projects
curl -i -X POST http://localhost:4000/api/admin/login -H "Content-Type: application/json" -d '{"email":"<ADMIN_EMAIL>","password":"<ADMIN_PASSWORD>"}'
```

Expected: health returns `{"status":"ok"}`, profile returns the seeded "Pragati Prabhu" record, projects returns 2 rows, login returns 200 with a `Set-Cookie: admin_token=...` header.

- [ ] **Step 6: Commit**

```bash
git add server/README.md server/data/.gitkeep server/uploads/.gitkeep .gitignore
git commit -m "Add backend README, gitignore, and verify full test/typecheck/lint pass"
```

---

## Definition of done

- [ ] `npm run typecheck`, `npm run lint`, and `npm test` all pass with zero errors in `/server`.
- [ ] `npm run db:push && npm run db:seed && npm run dev` boots a server that serves real resume-sourced content at every public `GET` endpoint.
- [ ] Admin login/logout/me, and full CRUD for every resource, work end-to-end via curl or the smoke test above.
- [ ] Contact form submission is rate-limited, honeypot-protected, and visible to the admin via `GET /api/admin/messages`.
- [ ] No secrets committed; `.env` is gitignored; `.env.example` documents every variable.
