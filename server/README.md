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
- `npm run db:push` — apply pending migrations from `drizzle/` (also runs automatically on every server start)
- `npm run db:generate` — after editing `src/db/schema.ts`, generate a new SQL migration into `drizzle/` and commit it
- `npm run db:seed` — idempotently seed the admin user and initial content

## API overview

Public (no auth): `GET /api/health`, `/api/profile`, `/api/social-links`, `/api/experiences`, `/api/projects`, `/api/projects/:slug`, `/api/skills`, `/api/education`, `/api/settings`, `POST /api/contact`. These are served by a read-only router instance with no write routes registered at all — they cannot accept POST/PUT/DELETE regardless of auth.

Admin (requires `admin_token` cookie from `POST /api/admin/login`): every method under `/api/admin/*` is uniformly authenticated, including `GET` — `GET /api/admin/{social-links,experiences,projects,skills,education,profile,settings}` requires the same `admin_token` cookie as the write routes. Full CRUD under `/api/admin/{social-links,experiences,projects,skills,education}`, `PUT /api/admin/profile`, `PUT /api/admin/settings`, `GET/PATCH/DELETE /api/admin/messages`, `POST /api/admin/uploads`. `POST /api/admin/login` is rate-limited (10 attempts / 15 minutes per IP).

### Array fields

`technologies` and `highlights` (experiences), and `technologies` and `images` (projects), are arrays of strings in the API — send and receive them as JSON arrays (e.g. `["React", "TypeScript"]`), not as JSON-encoded strings. They're stored as JSON TEXT internally, but that's an implementation detail; the API boundary always serializes/deserializes them.

### Uploads

`POST /api/admin/uploads` accepts PNG, JPEG, or WebP images (SVG is rejected — it can embed executable script content) and stores them in the database's `uploads` table, served publicly at `/uploads/<filename>`. The saved file's extension is derived from the validated `Content-Type`/mimetype only, never from the client-supplied original filename, so a mismatched filename (e.g. declaring `image/png` while naming the file `payload.html`) cannot result in a file being saved or served with an unexpected extension. Responses from `/uploads/*` include `X-Content-Type-Options: nosniff` and `Content-Disposition: inline`.

## Production deployment

The server creates its tables and seeds initial content on every boot (both idempotent), so a fresh database needs no manual setup. The database is Postgres: in production set `DATABASE_URL` to a Neon connection string (`postgresql://…?sslmode=require`); locally the default `pglite:./data/pglite` runs an embedded Postgres (PGlite) with nothing to install, and tests use an in-memory one. Uploads are stored in the database rather than on disk, so hosts with ephemeral filesystems (Render free plan) are fine. See the root `README.md` and `render.yaml` for the free Render + Vercel + Neon setup.
