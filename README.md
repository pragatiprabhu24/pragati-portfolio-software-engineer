# Pragati Prabhu — Portfolio

Premium, animated developer portfolio with an admin-editable CMS backend.

## Tech stack

- Frontend (`client/`): React, TypeScript, Vite, Tailwind CSS, Framer Motion, GSAP, TanStack Query, React Router
- Backend (`server/`): Express, TypeScript, libSQL/Drizzle, JWT auth — see `server/README.md`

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

## Deployment

Frontend deploys to Vercel with its project root set to `client/` (`client/vercel.json` handles SPA routing). Backend deployment options are documented in `server/README.md`.

## Status

Frontend foundation, all public portfolio sections, and the admin dashboard's foundation (authentication, protected routes, layout shell, dashboard overview) are complete. The admin CRUD management pages (Profile, Social Links, Experience, Projects, Skills, Education, Settings, Messages) are a follow-up plan.
