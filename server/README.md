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
