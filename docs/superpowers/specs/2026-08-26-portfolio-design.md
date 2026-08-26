# Pragati Prabhu Portfolio — Design Spec

Date: 2026-08-26
Status: Approved (chat), proceeding to implementation plan

## 1. Purpose & source of truth

Build a premium, animated, admin-editable developer portfolio for Pragati Prabhu (Full Stack Developer), replacing the existing site at https://pragati-prabhu-portfolio.vercel.app/ (a client-rendered SPA whose content could not be inspected beyond the page title — no content was carried over from it).

Factual content (roles, companies, dates, projects, skills) comes from the user's resume, transcribed inline in the originating request. Facts not provided (education institution/dates, resume PDF) ship as clearly-editable placeholders until the user supplies them; nothing is fabricated. Confirmed links:
- GitHub: https://github.com/pragatiprabhu24
- LinkedIn: https://www.linkedin.com/in/pragati-prabhu-b3a4b51b2/
- Email: pragatiprabhu9@gmail.com

Non-factual supporting copy (section taglines, category labels, microcopy) may be written freely and is expected to be edited later via the admin panel — the user explicitly approved this.

## 2. Scope

One cohesive project, built in ordered phases without a per-phase approval gate (user preference: "one spec, phased build, no stops"). Two runtime halves:
- **Frontend**: React + TypeScript + Vite + Tailwind, deployed to Vercel from repo root.
- **Backend**: Node + TypeScript + Express + Drizzle ORM (SQLite dev / Postgres prod), providing the content API, auth, and admin mutation endpoints.

## 3. Repo layout

```
/                       frontend (Vite root, deploys to Vercel as-is)
  src/
    components/         Button, MagneticButton, Badge, Container, SectionHeading,
                         ProjectCard, ExperienceItem, SkillTag, AnimatedText, Reveal,
                         Modal, Navbar, Footer, Cursor, LoadingScreen
    sections/            Hero, About, Experience, Projects, Skills, Education, Contact
    pages/               Home, ProjectDetail, admin/Login, admin/Dashboard,
                         admin/Profile, admin/Experience, admin/Projects, admin/Skills,
                         admin/Education, admin/Settings, admin/Messages
    animations/          useScrollReveal, useMagnetic, useParallax, useTextReveal,
                         useReducedMotion
    hooks/               useTheme, useAuth, resource query hooks
    api/                 typed fetch client (one module per resource) + TanStack Query
    types/               Profile, Experience, Project, Skill, Education, SocialLink,
                         SiteSettings, ContactMessage (mirrors server types)
    config/              nav config, curated font/accent presets
    assets/              self-hosted fonts, static icons
  index.html, vite.config.ts, tailwind.config.ts, package.json, .env.example
/server
  src/
    routes/ → controllers/ → services/ → db/ (Drizzle schema + repositories)
    middleware/          requireAuth, errorHandler, rateLimiter, validateBody (zod)
    models/              Drizzle schema (single file set, targets sqlite or pg)
    utils/               bcrypt helpers, jwt helpers, upload handling
    types/
    db/seed.ts           seeds admin user + resume-sourced content on first run
  uploads/                local image storage (dev); documented swap to object storage for prod
  package.json, .env.example
docs/superpowers/specs/  this file
README.md
```

Two independent `package.json`s. No monorepo tooling (npm workspaces, turborepo) — unnecessary at this scale (YAGNI).

## 4. Data model

Tables (Drizzle schema, `created_at`/`updated_at` on all):

- `admin_users` — id, email, password_hash
- `profile` — singleton row: name, title, intro, about_text, profile_image_url, resume_url
- `social_links` — id, platform, url, order
- `experiences` — id, company, position, location, start_date, end_date (nullable = present), description, technologies (json array), highlights (json array), order
- `projects` — id, name, slug, description, detailed_description, technologies (json array), category, images (json array of URLs), github_url (nullable), live_url (nullable), featured (bool), order
- `skills` — id, name, category, level (enum: familiar/proficient/advanced — no invented percentages), icon
- `education` — id, institution, degree, start_date, end_date, description, order
- `site_settings` — singleton row: hero_headline, hero_subtext, theme_mode (dark/light), accent_color (hex), font_heading (enum, curated set), font_body (enum, curated set), seo_title, seo_description, og_image_url
- `contact_messages` — id, name, email, subject, message, read (bool), created_at

All public content is served read-only via `GET /api/*`; all writes go through authenticated `POST/PUT/DELETE /api/admin/*`.

## 5. Theming: admin-configurable, guardrailed

Theme is not free-form CSS — it's a curated set of tokens exposed via `site_settings`, applied at runtime as CSS custom properties (`--bg`, `--fg`, `--accent`, `--font-heading`, `--font-body`, etc.) so the design stays coherent instead of breaking under arbitrary input:

- **Mode**: dark (default) / light — both palettes fully defined in advance.
- **Accent color**: a color picker in admin, constrained to reasonable contrast against the chosen mode (validated server-side against a minimum contrast ratio).
- **Fonts**: dropdown of 4-5 curated, self-hosted heading/body font pairs (no arbitrary Google Fonts URL injection — keeps performance and security intact). Default pair matches section 3 of the earlier design (display face + text face).
- **Images**: profile image, project images, OG image — uploaded via admin (multer → `/server/uploads`, served statically in dev; README documents swapping to S3/Cloudinary/Vercel Blob for production persistence, since local disk doesn't survive most serverless redeploys).

Frontend fetches `site_settings` once on load (cached), applies tokens before paint (avoids flash of unstyled theme), persists the *visitor's* light/dark override in localStorage on top of the admin-set default.

## 6. Visual identity

- Background `#0B0B0E` (dark default), foreground `#F2F1ED`, accent default `#7C6FF5` (signal violet) — all admin-overridable per §5.
- One display face for headings, one text face for body, both self-hosted via `@fontsource`.
- Hairline borders, subtle CSS grain overlay, glass effect reserved for the scrolled nav bar only.
- GSAP owns ScrollTrigger-driven sequences (hero intro, experience timeline scrub, horizontal/staggered project reveal). Framer Motion owns component-level entrance/hover/modal transitions. Never both on the same element.
- Custom cursor (desktop only, disabled on touch): smooth follow, magnetic buttons, hover-state expansion; never blocks interaction (falls back to native cursor on any pointer:coarse media query).

## 7. Sections (content-mapped, extra placeholder copy allowed)

Hero, About (animated stat strip derived from real experience dates), Experience (scroll-driven timeline: Akni Ai, Rytsense, Footprynt), Projects (case studies: Hospital Management System, GenAI Playground — abstract SVG/CSS hero art, no stock images, no invented screenshots), Skills (categorized constellation, no fake percentages), Education (single entry, placeholder until user supplies real data), Contact (validated form → `POST /api/contact`, honeypot + rate limit), Footer (name, title, GitHub, LinkedIn, email, back-to-top). Additional supporting microcopy/taglines may be added and are expected to be edited later via admin.

## 8. Routing

Single-page scroll experience for the main sections (`/`, anchor-based nav with active-section indicator), real routes for `/projects/:slug` (case study deep dives) and the full `/admin/*` tree (login, dashboard, profile, experience, projects, skills, education, settings, messages). Admin routes excluded from public nav, sitemap, and robots.txt indexing.

## 9. Auth

Single admin user seeded from `ADMIN_EMAIL` / `ADMIN_PASSWORD` env vars (bcrypt-hashed at seed time via `server/src/db/seed.ts`, never stored plaintext, never logged). Login issues a JWT in an httpOnly + secure (prod) cookie. `requireAuth` middleware protects all `/api/admin/*` routes. Logout clears the cookie. Auth logic isolated in `server/src/services/auth.service.ts` so it can be swapped for an OAuth provider later without touching controllers.

## 10. Error handling & validation

Centralized Express error-handling middleware (no per-route try/catch duplication). All request bodies validated with zod schemas shared conceptually between client and server types. Contact endpoint: rate-limited (e.g. 5 req/hour/IP) + honeypot field. Admin forms: react-hook-form + zod resolver, inline field errors, toast on success/failure. Empty states and loading states required everywhere the admin lists data (per user's explicit requirement — no blank screens).

## 11. Deployment

- Frontend → Vercel, deployed from repo root, `VITE_API_URL` env var points at the backend.
- Backend → cannot use SQLite in a serverless/ephemeral environment; README documents two supported paths: (a) a long-running Node host (Render/Railway/Fly) with Postgres, or (b) Vercel serverless functions + external Postgres (Neon/Supabase). Local dev always uses SQLite for zero-setup.
- `.env.example` at both `/` and `/server` enumerates every required variable (DB connection, JWT secret, admin seed credentials, upload storage config, CORS origin).

## 12. Testing / verification

No heavyweight test suite (explicit YAGNI from the user). Required bar: `tsc --noEmit` clean on both halves, ESLint clean, focused backend unit tests for auth (login success/failure, token validation) and contact-form validation (the two places a silent bug would actually hurt), and a manual pass through every public section + full admin CRUD flow + mobile viewport in a running dev server before declaring any phase complete.

## 13. Explicit non-goals (YAGNI)

No CMS abstraction beyond the tables above, no multi-tenant/multi-admin support, no OAuth in v1 (architected to allow it later), no object-storage integration in v1 (documented as a follow-up), no automated E2E test suite, no i18n/localization, no blog/CMS-for-articles feature — none of these were requested.
