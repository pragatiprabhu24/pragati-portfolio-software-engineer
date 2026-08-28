# Pragati Prabhu — Portfolio

Premium, animated developer portfolio with an admin-editable CMS backend.

## Tech stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, Framer Motion, GSAP, TanStack Query, React Router
- Backend: Express, TypeScript, libSQL/Drizzle, JWT auth — see `server/README.md` (on the backend branch; not present in this frontend-only branch)

## Frontend setup

```bash
cp .env.example .env   # set VITE_API_URL to your running backend
npm install
npm run dev
```

## Frontend scripts

- `npm run dev` — start the dev server
- `npm run build` — typecheck + production build
- `npm run typecheck` — `tsc -b`
- `npm run lint` — ESLint
- `npm test` — Vitest

## Backend setup

The API, database, and admin auth setup are documented in `server/README.md` on the backend branch (not present in this frontend-only branch) — the frontend needs a backend instance running (or its `VITE_API_URL` pointed at a deployed instance) to render any content.

## Deployment

Frontend deploys to Vercel from the repo root (`vercel.json` handles SPA routing). Backend deployment options are documented in `server/README.md` (on the backend branch).

## Status

Frontend foundation, all public portfolio sections, and the admin dashboard's foundation (authentication, protected routes, layout shell, dashboard overview) are complete. The admin CRUD management pages (Profile, Social Links, Experience, Projects, Skills, Education, Settings, Messages) are a follow-up plan.
