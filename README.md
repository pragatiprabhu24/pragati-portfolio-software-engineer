# Pragati Prabhu — Portfolio

Premium, animated developer portfolio with an admin-editable CMS backend.

## Tech stack

- Frontend (`client/`): React, TypeScript, Vite, Tailwind CSS, Framer Motion, GSAP, TanStack Query, React Router
- Backend (`server/`): Express, TypeScript, Postgres (Neon) with Drizzle, JWT auth — see `server/README.md`

## Repo layout

This is a single repo containing both projects: the frontend lives under `client/`, the backend lives under `server/`. Each has its own `package.json`, dependencies, and test runner — install and run them separately.

## Frontend setup

```bash
cd client
cp .env.example .env   # set VITE_API_URL to your running backend
npm install
npm run dev
```

The frontend needs a backend instance running (or its `VITE_API_URL` pointed at a deployed instance) to render any content — see Backend setup below.

## Frontend scripts

- `npm run dev` — start the dev server
- `npm run build` — typecheck + production build
- `npm run typecheck` — `tsc -b`
- `npm run lint` — ESLint
- `npm test` — Vitest

## Backend setup

```bash
cd server
cp .env.example .env   # fill in JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run db:push
npm run db:seed
npm run dev
```

Full API reference, scripts, and production-deployment notes are in `server/README.md`.

## Deployment (free tier)

- **Database — Neon** (hosted Postgres): create a project at neon.tech and copy its connection string (`postgresql://…neon.tech/neondb?sslmode=require`).
- **Backend — Render**: New → Blueprint → this repo. `render.yaml` defines the service (`pragati-portfolio-api`, root `server/`); fill in `DATABASE_URL` (the Neon connection string), `ADMIN_EMAIL`, `ADMIN_PASSWORD`. Migrations run and content is seeded automatically on boot.
- **Frontend — Vercel**: import this repo with root directory `client/`. No env vars needed: `client/vercel.json` rewrites `/api/*` and `/uploads/*` to the Render service, so the API is same-origin and the admin cookie stays first-party. If the Render URL differs from `pragati-portfolio-api.onrender.com`, update it there.

Render's free plan sleeps after 15 minutes idle (first request then takes ~30–50s). Uploaded images are stored in the database, so they survive Render's ephemeral disk.

## Status

The full site is complete: all public portfolio sections, and the entire admin CMS (authentication, dashboard, and CRUD management for Profile, Social Links, Experience, Projects, Skills, Education, Settings, and Messages).
