# Pragati Prabhu — Portfolio

Premium, animated developer portfolio with an admin-editable CMS backend.

## Tech stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, Framer Motion, GSAP, TanStack Query, React Router
- Backend: see `server/README.md` — Express, TypeScript, libSQL/Drizzle, JWT auth

## Frontend setup

```bash
cp .env.example .env   # set VITE_API_URL to your running backend
npm install
npm run dev
```

## Frontend scripts

- `npm run dev` — start the dev server
- `npm run build` — typecheck + production build
- `npm run typecheck` — `tsc -b --noEmit`
- `npm run lint` — ESLint
- `npm test` — Vitest

## Backend setup

See `server/README.md` for the API, database, and admin auth setup — the frontend needs it running (or its `VITE_API_URL` pointed at a deployed instance) to render any content.

## Deployment

Frontend deploys to Vercel from the repo root (`vercel.json` handles SPA routing). Backend deployment options are documented in `server/README.md`.

## Status

This covers the frontend foundation (design system, theming, API client, animation hooks, site shell) and the complete backend API. Public portfolio sections (Hero, About, Experience, Projects, Skills, Education, Contact) and the admin dashboard are built in follow-up plans.
