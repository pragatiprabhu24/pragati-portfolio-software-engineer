# Portfolio Frontend Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the frontend project's foundation — scaffold, design tokens, typed content layer + API client, admin-configurable theme system, reusable animation hooks, the core design-system component library, custom cursor, loading screen, and site shell (nav/footer/routing) — so the next plan (public portfolio sections) has everything it needs to assemble the actual page.

**Architecture:** Vite + React + TypeScript at the repo root (deploys to Vercel as-is). Content flows from the backend API (already built, see the backend plan) through a typed fetch client and TanStack Query hooks — no content is hardcoded in components. Theming is driven by `site_settings` fetched at runtime and applied as CSS custom properties before paint, layered under a visitor-local dark/light override. GSAP owns viewport-scroll-driven animation (introduced here as hook utilities, used by the next plan's sections); Framer Motion owns component-level entrance/hover/tap micro-interactions (used directly in this plan's components).

**Tech Stack:** React 18, TypeScript (strict), Vite, Tailwind CSS 3, Framer Motion, GSAP + ScrollTrigger, TanStack Query, React Router v6, Lucide React, self-hosted fonts via `@fontsource`, Vitest + React Testing Library.

**Spec:** `docs/superpowers/specs/2026-08-26-portfolio-design.md` (sections 2, 3, 5, 6, 8, 9 — repo layout, data architecture, theming, visual identity, custom cursor, routing — apply directly to this plan)

## Global Constraints

- TypeScript strict mode on; no `any`.
- No content hardcoded in components — all portfolio content comes from the backend API via the typed client + TanStack Query hooks built in this plan.
- Public API base URL comes from `VITE_API_URL` (env var), never hardcoded.
- Respect `prefers-reduced-motion` — every animation hook must degrade gracefully when it's set.
- Custom cursor and any hover/magnetic effects must be automatically disabled on touch/coarse-pointer devices (`(pointer: coarse)`), never blocking interaction.
- No heavyweight test suite for presentational/animated components (per spec §12) — TDD is used only where there's real logic to test (pure functions, hooks with computable output, the API client); visual/animation components are verified by running the dev server and are noted as such in their task.
- Follow the file structure from spec §2/§3: `src/{components,sections,pages,animations,hooks,api,types,config,assets}`.

---

## Task 1: Project scaffold — Vite, React, TypeScript, Tailwind, tooling

**Files:**
- Create: `package.json`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `tailwind.config.ts`
- Create: `postcss.config.js`
- Create: `.eslintrc.cjs`
- Create: `.prettierrc`
- Create: `.env.example`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/App.test.tsx`
- Create: `src/vite-env.d.ts`

**Interfaces:**
- Produces: a running Vite dev server (`npm run dev`) rendering `<App />` into `#root`; `npm run build` producing a static `dist/`; `npm test` running Vitest with jsdom + Testing Library configured. Path alias `@/*` → `src/*` (both `vite.config.ts` and `tsconfig.json`).

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "pragati-prabhu-portfolio",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "typecheck": "tsc -b --noEmit",
    "lint": "eslint src --ext .ts,.tsx",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@fontsource/ibm-plex-sans": "^5.0.20",
    "@fontsource/inter": "^5.0.18",
    "@fontsource/jetbrains-mono": "^5.0.20",
    "@fontsource/sora": "^5.0.20",
    "@fontsource/space-grotesk": "^5.0.20",
    "@fontsource/unbounded": "^5.0.20",
    "@tanstack/react-query": "^5.51.0",
    "clsx": "^2.1.1",
    "framer-motion": "^11.3.0",
    "gsap": "^3.12.5",
    "lucide-react": "^0.400.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.25.0"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.4.6",
    "@testing-library/react": "^16.0.0",
    "@testing-library/user-event": "^14.5.2",
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@typescript-eslint/eslint-plugin": "^7.16.0",
    "@typescript-eslint/parser": "^7.16.0",
    "@vitejs/plugin-react": "^4.3.1",
    "autoprefixer": "^10.4.19",
    "eslint": "^8.57.0",
    "eslint-plugin-react-hooks": "^4.6.2",
    "eslint-plugin-react-refresh": "^0.4.7",
    "jsdom": "^24.1.0",
    "postcss": "^8.4.39",
    "prettier": "^3.3.3",
    "tailwindcss": "^3.4.6",
    "typescript": "^5.5.3",
    "vite": "^5.3.3",
    "vitest": "^2.0.0"
  }
}
```

- [ ] **Step 2: Create `vite.config.ts`**

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, 'src') },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.ts',
  },
});
```

- [ ] **Step 3: Create `src/setupTests.ts`**

jsdom (the test environment) does not implement `window.matchMedia` or `IntersectionObserver` at all — any component that calls either (several will, across later tasks: `useReducedMotion`, `shouldEnableCursor`, `useActiveSection`) throws immediately in a test that doesn't provide one. Individual tests that need specific matching behavior (e.g. simulating a touch device) assign their own `window.matchMedia` mock directly and that override wins for that test; this file only provides safe, non-crashing defaults for tests that mount a larger tree without caring about those specifics (e.g. Task 14's full-`<App />` smoke test).

```ts
import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

if (!window.matchMedia) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
}

if (!('IntersectionObserver' in window)) {
  class MockIntersectionObserver implements IntersectionObserver {
    readonly root = null;
    readonly rootMargin = '';
    readonly thresholds: ReadonlyArray<number> = [];
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
    takeRecords = () => [];
  }
  // @ts-expect-error -- jsdom has no IntersectionObserver; this is a minimal test-only stub
  window.IntersectionObserver = MockIntersectionObserver;
}
```

- [ ] **Step 4: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": { "@/*": ["src/*"] }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

- [ ] **Step 5: Create `tsconfig.node.json`**

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts"]
}
```

- [ ] **Step 6: Create `tailwind.config.ts`**

```ts
import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        'bg-surface': 'var(--bg-surface)',
        fg: 'var(--fg)',
        'fg-muted': 'var(--fg-muted)',
        accent: 'var(--accent)',
        border: 'var(--border)',
      },
      fontFamily: {
        heading: 'var(--font-heading)',
        body: 'var(--font-body)',
      },
    },
  },
  plugins: [],
} satisfies Config;
```

- [ ] **Step 7: Create `postcss.config.js`**

```js
export default {
  plugins: { tailwindcss: {}, autoprefixer: {} },
};
```

- [ ] **Step 8: Create `.eslintrc.cjs`**

```js
module.exports = {
  root: true,
  env: { browser: true, es2022: true },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react-hooks/recommended',
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: { ecmaVersion: 2022, sourceType: 'module' },
  plugins: ['react-refresh'],
  rules: {
    '@typescript-eslint/no-explicit-any': 'error',
    'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
  },
  ignorePatterns: ['dist', '.eslintrc.cjs', 'node_modules'],
};
```

- [ ] **Step 9: Create `.prettierrc`**

```json
{ "semi": true, "singleQuote": true, "trailingComma": "all", "printWidth": 100 }
```

- [ ] **Step 10: Create `.env.example`**

```
VITE_API_URL=http://localhost:4000
```

- [ ] **Step 11: Create `index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Pragati Prabhu — Full Stack Developer</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 12: Create `src/vite-env.d.ts`**

```ts
/// <reference types="vite/client" />
```

- [ ] **Step 13: Write the failing smoke test**

```tsx
// src/App.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

describe('App', () => {
  it('renders without crashing', () => {
    render(<App />);
    expect(screen.getByTestId('app-root')).toBeInTheDocument();
  });
});
```

- [ ] **Step 14: Run test to verify it fails**

Run: `npm install && npm test`
Expected: FAIL — `App.tsx` does not exist / no default export.

- [ ] **Step 15: Create `src/App.tsx`**

```tsx
function App() {
  return <div data-testid="app-root" />;
}

export default App;
```

- [ ] **Step 16: Create `src/main.tsx`**

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './styles/index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

(`src/styles/index.css` doesn't exist yet — created in Task 2. `App.tsx`'s own test doesn't import it, so this doesn't block Step 17.)

- [ ] **Step 17: Run test to verify it passes**

Run: `npm test`
Expected: PASS (1 test)

- [ ] **Step 18: Run the build to verify the toolchain works end-to-end**

Run: `npm run typecheck` (will fail until Task 2 creates `styles/index.css` — that's fine, expected; verify it fails ONLY on the missing CSS import, not on any other error) — then run `npm run build`, expected to fail with the same missing-file reason. This confirms the scaffold compiles correctly aside from the not-yet-created files.

- [ ] **Step 19: Commit**

```bash
git add package.json vite.config.ts tsconfig.json tsconfig.node.json tailwind.config.ts postcss.config.js .eslintrc.cjs .prettierrc .env.example index.html src/main.tsx src/App.tsx src/App.test.tsx src/vite-env.d.ts src/setupTests.ts
git commit -m "Scaffold Vite + React + TypeScript + Tailwind frontend project"
```

---

## Task 2: Design tokens and global styles

**Files:**
- Create: `src/styles/index.css`

**Interfaces:**
- Produces: CSS custom properties on `:root` for the default dark theme (`--bg`, `--bg-surface`, `--fg`, `--fg-muted`, `--accent`, `--border`, `--font-heading`, `--font-body`), a `[data-theme="light"]` override block, a `.grain` utility class (subtle noise overlay), and Tailwind's base/components/utilities layers. `--accent`, `--font-heading`, `--font-body` are meant to be overridden at runtime by the theme hook (Task 7) — their `:root` values here are just sane defaults matching the backend's seeded `site_settings` (`#7C6FF5`, Sora, Inter).

- [ ] **Step 1: Create `src/styles/index.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --bg: #0b0b0e;
  --bg-surface: #131318;
  --fg: #f2f1ed;
  --fg-muted: #9a9aa2;
  --accent: #7c6ff5;
  --border: rgba(242, 241, 237, 0.12);
  --font-heading: 'Sora', system-ui, sans-serif;
  --font-body: 'Inter', system-ui, sans-serif;
}

[data-theme='light'] {
  --bg: #f2f1ed;
  --bg-surface: #ffffff;
  --fg: #0b0b0e;
  --fg-muted: #5a5a63;
  --border: rgba(11, 11, 14, 0.12);
}

* {
  border-color: var(--border);
}

html {
  scroll-behavior: smooth;
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

body {
  background-color: var(--bg);
  color: var(--fg);
  font-family: var(--font-body);
}

/* Applied to <body> by the Cursor component (desktop/fine-pointer only) so the
   native OS cursor is hidden in favor of the custom-drawn one. */
body.custom-cursor-active,
body.custom-cursor-active a,
body.custom-cursor-active button {
  cursor: none;
}

.grain {
  position: relative;
}

.grain::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0.035;
  mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}
```

- [ ] **Step 2: Verify the build now succeeds**

Run: `npm run typecheck && npm run build`
Expected: both PASS (no errors).

- [ ] **Step 3: Commit**

```bash
git add src/styles/index.css
git commit -m "Add design tokens and global styles"
```

---

## Task 3: Content types and font configuration

**Files:**
- Create: `src/types/profile.ts`
- Create: `src/types/experience.ts`
- Create: `src/types/project.ts`
- Create: `src/types/skill.ts`
- Create: `src/types/education.ts`
- Create: `src/types/socialLink.ts`
- Create: `src/types/siteSettings.ts`
- Create: `src/types/contactMessage.ts`
- Create: `src/types/index.ts`
- Create: `src/config/fonts.ts`
- Create: `src/config/fonts.test.ts`

**Interfaces:**
- Produces: TypeScript interfaces mirroring the backend's API response shapes exactly (camelCase, matching `server/src/db/schema.ts` field names — this frontend consumes the backend built in the companion plan). `FontKey` union type (`'sora' | 'space-grotesk' | 'clash-display' | 'inter' | 'ibm-plex-sans' | 'jetbrains-mono'`, matching the backend's `FONT_OPTIONS` enum exactly) and `getFontStack(key: FontKey): { family: string; cssClass: string }` from `src/config/fonts.ts` — consumed by the theme hook (Task 7).

- [ ] **Step 1: Create the type files**

```ts
// src/types/profile.ts
export interface Profile {
  id: number;
  name: string;
  title: string;
  intro: string;
  aboutText: string;
  profileImageUrl: string | null;
  resumeUrl: string | null;
  createdAt: string;
  updatedAt: string;
}
```

```ts
// src/types/experience.ts
export interface Experience {
  id: number;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string | null;
  description: string;
  technologies: string[];
  highlights: string[];
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}
```

```ts
// src/types/project.ts
export interface Project {
  id: number;
  name: string;
  slug: string;
  description: string;
  detailedDescription: string;
  technologies: string[];
  category: string;
  images: string[];
  githubUrl: string | null;
  liveUrl: string | null;
  featured: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}
```

```ts
// src/types/skill.ts
export type SkillLevel = 'familiar' | 'proficient' | 'advanced';

export interface Skill {
  id: number;
  name: string;
  category: string;
  level: SkillLevel;
  icon: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}
```

```ts
// src/types/education.ts
export interface Education {
  id: number;
  institution: string;
  degree: string;
  startDate: string;
  endDate: string | null;
  description: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}
```

```ts
// src/types/socialLink.ts
export interface SocialLink {
  id: number;
  platform: string;
  url: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}
```

```ts
// src/types/siteSettings.ts
export type ThemeMode = 'dark' | 'light';
export type FontKey = 'sora' | 'space-grotesk' | 'clash-display' | 'inter' | 'ibm-plex-sans' | 'jetbrains-mono';

export interface SiteSettings {
  id: number;
  heroHeadline: string;
  heroSubtext: string;
  themeMode: ThemeMode;
  accentColor: string;
  fontHeading: FontKey;
  fontBody: FontKey;
  seoTitle: string;
  seoDescription: string;
  ogImageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}
```

```ts
// src/types/contactMessage.ts
export interface ContactMessageInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}
```

```ts
// src/types/index.ts
export * from './profile';
export * from './experience';
export * from './project';
export * from './skill';
export * from './education';
export * from './socialLink';
export * from './siteSettings';
export * from './contactMessage';
```

- [ ] **Step 2: Write the failing test for the font config**

```ts
// src/config/fonts.test.ts
import { describe, it, expect } from 'vitest';
import { getFontStack } from './fonts';

describe('getFontStack', () => {
  it('returns the Sora stack for "sora"', () => {
    const result = getFontStack('sora');
    expect(result.family).toContain('Sora');
  });

  it('maps "clash-display" to a real installed display face (Unbounded)', () => {
    const result = getFontStack('clash-display');
    expect(result.family).toContain('Unbounded');
  });

  it('returns a fallback stack that always includes a generic family', () => {
    const result = getFontStack('inter');
    expect(result.family).toMatch(/sans-serif|monospace/);
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npm test`
Expected: FAIL — `fonts.ts` doesn't exist.

- [ ] **Step 4: Implement `src/config/fonts.ts`**

```ts
import '@fontsource/sora/400.css';
import '@fontsource/sora/600.css';
import '@fontsource/sora/700.css';
import '@fontsource/space-grotesk/400.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/700.css';
import '@fontsource/unbounded/400.css';
import '@fontsource/unbounded/700.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import type { FontKey } from '@/types';

interface FontStack {
  family: string;
}

// "clash-display" is stored by the backend as a curated font option, but the actual
// Clash Display typeface isn't distributed via npm/@fontsource (it's a Fontshare-only
// release). Unbounded is the closest self-hostable bold geometric display face and is
// used as its real rendering — the admin-facing label still reads "Clash Display".
const FONT_STACKS: Record<FontKey, FontStack> = {
  sora: { family: '"Sora", system-ui, sans-serif' },
  'space-grotesk': { family: '"Space Grotesk", system-ui, sans-serif' },
  'clash-display': { family: '"Unbounded", system-ui, sans-serif' },
  inter: { family: '"Inter", system-ui, sans-serif' },
  'ibm-plex-sans': { family: '"IBM Plex Sans", system-ui, sans-serif' },
  'jetbrains-mono': { family: '"JetBrains Mono", ui-monospace, monospace' },
};

export function getFontStack(key: FontKey): FontStack {
  return FONT_STACKS[key];
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npm test`
Expected: PASS.

- [ ] **Step 6: Verify build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/types src/config/fonts.ts src/config/fonts.test.ts
git commit -m "Add content types and font configuration"
```

---

## Task 4: Typed API client

**Files:**
- Create: `src/api/client.ts`
- Create: `src/api/client.test.ts`

**Interfaces:**
- Consumes: `VITE_API_URL` env var.
- Produces: `class ApiError extends Error { status: number }`; `apiFetch<T>(path: string, init?: RequestInit): Promise<T>` — prefixes `path` with the API base URL, sets `credentials: 'include'` (needed later for admin cookie auth), parses JSON responses, and on a non-2xx response throws `ApiError` with the server's `error.message` if present, else a generic message.

- [ ] **Step 1: Write the failing tests**

```ts
// src/api/client.test.ts
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { apiFetch, ApiError } from './client';

describe('apiFetch', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('returns parsed JSON on success', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ hello: 'world' }),
    } as Response);

    const result = await apiFetch<{ hello: string }>('/api/health');
    expect(result.hello).toBe('world');
  });

  it('sends credentials: include on every request', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) } as Response);
    global.fetch = fetchMock;

    await apiFetch('/api/health');

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/health'),
      expect.objectContaining({ credentials: 'include' }),
    );
  });

  it('throws ApiError with the server message on a non-2xx response', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({ error: { message: 'Not found' } }),
    } as Response);

    await expect(apiFetch('/api/missing')).rejects.toThrow('Not found');
    await expect(apiFetch('/api/missing')).rejects.toBeInstanceOf(ApiError);
  });

  it('falls back to a generic message when the error body is unparseable', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => {
        throw new Error('not json');
      },
    } as Response);

    await expect(apiFetch('/api/broken')).rejects.toThrow('Request failed with status 500');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL — `client.ts` doesn't exist.

- [ ] **Step 3: Implement `src/api/client.ts`**

```ts
const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  });

  if (!response.ok) {
    try {
      const body = (await response.json()) as { error?: { message?: string } };
      throw new ApiError(response.status, body.error?.message ?? `Request failed with status ${response.status}`);
    } catch (err) {
      if (err instanceof ApiError) throw err;
      throw new ApiError(response.status, `Request failed with status ${response.status}`);
    }
  }

  return response.json() as Promise<T>;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/api/client.ts src/api/client.test.ts
git commit -m "Add typed API client with error handling"
```

---

## Task 5: Resource API modules and TanStack Query hooks

**Files:**
- Create: `src/api/profile.ts`
- Create: `src/api/experiences.ts`
- Create: `src/api/projects.ts`
- Create: `src/api/skills.ts`
- Create: `src/api/education.ts`
- Create: `src/api/socialLinks.ts`
- Create: `src/api/settings.ts`
- Create: `src/api/contact.ts`
- Create: `src/api/queries.test.ts`
- Create: `src/App.tsx` (modify: wrap in `QueryClientProvider`)

**Interfaces:**
- Consumes: `apiFetch` (Task 4), types (Task 3).
- Produces: for each resource, a fetch function (`fetchProfile(): Promise<Profile>`, `fetchExperiences(): Promise<Experience[]>`, `fetchProjects(): Promise<Project[]>`, `fetchProjectBySlug(slug: string): Promise<Project>`, `fetchSkills(): Promise<Skill[]>`, `fetchEducation(): Promise<Education[]>`, `fetchSocialLinks(): Promise<SocialLink[]>`, `fetchSettings(): Promise<SiteSettings>`) and a matching TanStack Query hook (`useProfile()`, `useExperiences()`, `useProjects()`, `useProject(slug: string)`, `useSkills()`, `useEducation()`, `useSocialLinks()`, `useSettings()`), plus `submitContactMessage(input: ContactMessageInput): Promise<{ ok: true }>` from `contact.ts` (no query hook — it's a mutation, used directly in the contact form in the next plan).

- [ ] **Step 1: Write the failing test**

```ts
// src/api/queries.test.ts
import { describe, it, expect, vi, afterEach } from 'vitest';
import * as client from './client';
import { fetchProfile } from './profile';
import { fetchExperiences } from './experiences';
import { fetchProjects, fetchProjectBySlug } from './projects';
import { fetchSkills } from './skills';
import { fetchEducation } from './education';
import { fetchSocialLinks } from './socialLinks';
import { fetchSettings } from './settings';
import { submitContactMessage } from './contact';

describe('resource API modules', () => {
  afterEach(() => vi.restoreAllMocks());

  it('fetchProfile calls GET /api/profile', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue({});
    await fetchProfile();
    expect(spy).toHaveBeenCalledWith('/api/profile');
  });

  it('fetchExperiences calls GET /api/experiences', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue([]);
    await fetchExperiences();
    expect(spy).toHaveBeenCalledWith('/api/experiences');
  });

  it('fetchProjects calls GET /api/projects', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue([]);
    await fetchProjects();
    expect(spy).toHaveBeenCalledWith('/api/projects');
  });

  it('fetchProjectBySlug calls GET /api/projects/:slug', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue({});
    await fetchProjectBySlug('hospital-management-system');
    expect(spy).toHaveBeenCalledWith('/api/projects/hospital-management-system');
  });

  it('fetchSkills calls GET /api/skills', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue([]);
    await fetchSkills();
    expect(spy).toHaveBeenCalledWith('/api/skills');
  });

  it('fetchEducation calls GET /api/education', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue([]);
    await fetchEducation();
    expect(spy).toHaveBeenCalledWith('/api/education');
  });

  it('fetchSocialLinks calls GET /api/social-links', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue([]);
    await fetchSocialLinks();
    expect(spy).toHaveBeenCalledWith('/api/social-links');
  });

  it('fetchSettings calls GET /api/settings', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue({});
    await fetchSettings();
    expect(spy).toHaveBeenCalledWith('/api/settings');
  });

  it('submitContactMessage POSTs to /api/contact with the input as JSON', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue({ ok: true });
    const input = { name: 'Jane', email: 'jane@example.com', subject: 'Hi', message: 'Hello' };
    await submitContactMessage(input);
    expect(spy).toHaveBeenCalledWith('/api/contact', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL — modules don't exist.

- [ ] **Step 3: Implement each resource module**

```ts
// src/api/profile.ts
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from './client';
import type { Profile } from '@/types';

export function fetchProfile(): Promise<Profile> {
  return apiFetch<Profile>('/api/profile');
}

export function useProfile() {
  return useQuery({ queryKey: ['profile'], queryFn: fetchProfile });
}
```

```ts
// src/api/experiences.ts
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from './client';
import type { Experience } from '@/types';

export function fetchExperiences(): Promise<Experience[]> {
  return apiFetch<Experience[]>('/api/experiences');
}

export function useExperiences() {
  return useQuery({ queryKey: ['experiences'], queryFn: fetchExperiences });
}
```

```ts
// src/api/projects.ts
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from './client';
import type { Project } from '@/types';

export function fetchProjects(): Promise<Project[]> {
  return apiFetch<Project[]>('/api/projects');
}

export function fetchProjectBySlug(slug: string): Promise<Project> {
  return apiFetch<Project>(`/api/projects/${slug}`);
}

export function useProjects() {
  return useQuery({ queryKey: ['projects'], queryFn: fetchProjects });
}

export function useProject(slug: string) {
  return useQuery({ queryKey: ['projects', slug], queryFn: () => fetchProjectBySlug(slug) });
}
```

```ts
// src/api/skills.ts
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from './client';
import type { Skill } from '@/types';

export function fetchSkills(): Promise<Skill[]> {
  return apiFetch<Skill[]>('/api/skills');
}

export function useSkills() {
  return useQuery({ queryKey: ['skills'], queryFn: fetchSkills });
}
```

```ts
// src/api/education.ts
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from './client';
import type { Education } from '@/types';

export function fetchEducation(): Promise<Education[]> {
  return apiFetch<Education[]>('/api/education');
}

export function useEducation() {
  return useQuery({ queryKey: ['education'], queryFn: fetchEducation });
}
```

```ts
// src/api/socialLinks.ts
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from './client';
import type { SocialLink } from '@/types';

export function fetchSocialLinks(): Promise<SocialLink[]> {
  return apiFetch<SocialLink[]>('/api/social-links');
}

export function useSocialLinks() {
  return useQuery({ queryKey: ['socialLinks'], queryFn: fetchSocialLinks });
}
```

```ts
// src/api/settings.ts
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from './client';
import type { SiteSettings } from '@/types';

export function fetchSettings(): Promise<SiteSettings> {
  return apiFetch<SiteSettings>('/api/settings');
}

export function useSettings() {
  return useQuery({ queryKey: ['settings'], queryFn: fetchSettings, staleTime: Infinity });
}
```

```ts
// src/api/contact.ts
import { apiFetch } from './client';
import type { ContactMessageInput } from '@/types';

export function submitContactMessage(input: ContactMessageInput): Promise<{ ok: true }> {
  return apiFetch<{ ok: true }>('/api/contact', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}
```

- [ ] **Step 4: Wrap `App.tsx` in `QueryClientProvider`**

```tsx
// src/App.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div data-testid="app-root" />
    </QueryClientProvider>
  );
}

export default App;
```

- [ ] **Step 5: Run tests to verify everything passes**

Run: `npm test`
Expected: PASS (App.test.tsx's existing assertion still holds since `data-testid="app-root"` is preserved).

- [ ] **Step 6: Commit**

```bash
git add src/api src/App.tsx
git commit -m "Add resource API modules, query hooks, and QueryClientProvider"
```

---

## Task 6: Reduced-motion hook and pure theme-computation logic

**Files:**
- Create: `src/hooks/useReducedMotion.ts`
- Create: `src/hooks/useReducedMotion.test.ts`
- Create: `src/hooks/computeThemeVars.ts`
- Create: `src/hooks/computeThemeVars.test.ts`

**Interfaces:**
- Produces: `useReducedMotion(): boolean` (reads `matchMedia('(prefers-reduced-motion: reduce)')`, reactive to changes); `computeThemeVars(settings: SiteSettings, override: ThemeMode | null): { mode: ThemeMode; vars: Record<string, string> }` — a pure function (no DOM access) that resolves the effective theme mode (visitor override wins over `settings.themeMode`) and the CSS variable map to apply (`--accent`, `--font-heading`, `--font-body`), using `getFontStack` (Task 3). This pure function is what Task 7's `useTheme` hook applies to the DOM.

- [ ] **Step 1: Write the failing tests for `useReducedMotion`**

```ts
// src/hooks/useReducedMotion.test.ts
import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useReducedMotion } from './useReducedMotion';

function mockMatchMedia(matches: boolean) {
  const listeners: Array<(e: { matches: boolean }) => void> = [];
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches,
    media: query,
    addEventListener: (_: string, cb: (e: { matches: boolean }) => void) => listeners.push(cb),
    removeEventListener: vi.fn(),
  }));
  return {
    trigger: (next: boolean) => listeners.forEach((cb) => cb({ matches: next })),
  };
}

describe('useReducedMotion', () => {
  afterEach(() => vi.restoreAllMocks());

  it('returns false when the media query does not match', () => {
    mockMatchMedia(false);
    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(false);
  });

  it('returns true when the media query matches', () => {
    mockMatchMedia(true);
    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(true);
  });

  it('updates reactively when the media query changes', () => {
    const { trigger } = mockMatchMedia(false);
    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(false);
    act(() => trigger(true));
    expect(result.current).toBe(true);
  });
});
```

- [ ] **Step 2: Implement `src/hooks/useReducedMotion.ts`**

```ts
import { useEffect, useState } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(QUERY).matches : false,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia(QUERY);
    const listener = (event: { matches: boolean }) => setReduced(event.matches);
    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, []);

  return reduced;
}
```

- [ ] **Step 3: Run test to verify it passes**

Run: `npm test`
Expected: PASS.

- [ ] **Step 4: Write the failing tests for `computeThemeVars`**

```ts
// src/hooks/computeThemeVars.test.ts
import { describe, it, expect } from 'vitest';
import { computeThemeVars } from './computeThemeVars';
import type { SiteSettings } from '@/types';

const baseSettings: SiteSettings = {
  id: 1,
  heroHeadline: 'Pragati Prabhu',
  heroSubtext: 'Full Stack Developer',
  themeMode: 'dark',
  accentColor: '#7C6FF5',
  fontHeading: 'sora',
  fontBody: 'inter',
  seoTitle: 'x',
  seoDescription: 'x',
  ogImageUrl: null,
  createdAt: '',
  updatedAt: '',
};

describe('computeThemeVars', () => {
  it('uses the admin-set theme mode when there is no visitor override', () => {
    const result = computeThemeVars(baseSettings, null);
    expect(result.mode).toBe('dark');
  });

  it('lets a visitor override win over the admin-set mode', () => {
    const result = computeThemeVars(baseSettings, 'light');
    expect(result.mode).toBe('light');
  });

  it('applies the accent color as a CSS variable', () => {
    const result = computeThemeVars(baseSettings, null);
    expect(result.vars['--accent']).toBe('#7C6FF5');
  });

  it('resolves heading and body fonts via getFontStack', () => {
    const result = computeThemeVars(baseSettings, null);
    expect(result.vars['--font-heading']).toContain('Sora');
    expect(result.vars['--font-body']).toContain('Inter');
  });
});
```

- [ ] **Step 5: Run test to verify it fails**

Run: `npm test`
Expected: FAIL — `computeThemeVars.ts` doesn't exist.

- [ ] **Step 6: Implement `src/hooks/computeThemeVars.ts`**

```ts
import { getFontStack } from '@/config/fonts';
import type { SiteSettings, ThemeMode } from '@/types';

export interface ComputedTheme {
  mode: ThemeMode;
  vars: Record<string, string>;
}

export function computeThemeVars(settings: SiteSettings, override: ThemeMode | null): ComputedTheme {
  const mode = override ?? settings.themeMode;
  return {
    mode,
    vars: {
      '--accent': settings.accentColor,
      '--font-heading': getFontStack(settings.fontHeading).family,
      '--font-body': getFontStack(settings.fontBody).family,
    },
  };
}
```

- [ ] **Step 7: Run test to verify it passes**

Run: `npm test`
Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add src/hooks/useReducedMotion.ts src/hooks/useReducedMotion.test.ts src/hooks/computeThemeVars.ts src/hooks/computeThemeVars.test.ts
git commit -m "Add reduced-motion hook and pure theme-computation logic"
```

---

## Task 7: Theme hook (applies computed theme to the DOM, persists visitor override)

**Files:**
- Create: `src/hooks/useTheme.ts`

**Interfaces:**
- Consumes: `useSettings` (Task 5), `computeThemeVars` (Task 6).
- Produces: `useTheme(): { mode: ThemeMode; toggle: () => void; isLoading: boolean }` — on settings load, applies `computeThemeVars`'s CSS vars to `document.documentElement.style` and sets `data-theme` to the resolved mode; reads/writes the visitor override to `localStorage` under key `portfolio-theme-override`; `toggle()` flips the override and re-applies. This task has no dedicated unit test — the logic it depends on (`computeThemeVars`) is already tested in Task 6, and this hook's own job is DOM side-effects + `localStorage`, which is verified visually once it's wired into the app shell in Task 12. Skipping a redundant DOM-mock test here matches spec §12's guidance to reserve automated tests for real logic, not side-effect wiring.

- [ ] **Step 1: Implement `src/hooks/useTheme.ts`**

```ts
import { useEffect, useState } from 'react';
import { useSettings } from '@/api/settings';
import { computeThemeVars } from './computeThemeVars';
import type { ThemeMode } from '@/types';

const STORAGE_KEY = 'portfolio-theme-override';

function readOverride(): ThemeMode | null {
  if (typeof window === 'undefined') return null;
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored === 'dark' || stored === 'light' ? stored : null;
}

export function useTheme() {
  const { data: settings, isLoading } = useSettings();
  const [override, setOverride] = useState<ThemeMode | null>(readOverride);

  useEffect(() => {
    if (!settings) return;
    const { mode, vars } = computeThemeVars(settings, override);
    const root = document.documentElement;
    root.setAttribute('data-theme', mode);
    Object.entries(vars).forEach(([key, value]) => root.style.setProperty(key, value));
  }, [settings, override]);

  function toggle() {
    const current = settings ? computeThemeVars(settings, override).mode : 'dark';
    const next: ThemeMode = current === 'dark' ? 'light' : 'dark';
    window.localStorage.setItem(STORAGE_KEY, next);
    setOverride(next);
  }

  return {
    mode: settings ? computeThemeVars(settings, override).mode : 'dark',
    toggle,
    isLoading,
  };
}
```

- [ ] **Step 2: Verify the build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/hooks/useTheme.ts
git commit -m "Add theme hook applying computed theme to the DOM with visitor override persistence"
```

---

## Task 8: Scroll/motion animation hooks (GSAP + Framer Motion utilities)

**Files:**
- Create: `src/animations/gsap.ts`
- Create: `src/animations/useScrollReveal.ts`
- Create: `src/animations/useParallax.ts`
- Create: `src/animations/useMagnetic.ts`
- Create: `src/animations/useMagnetic.test.ts`
- Create: `src/animations/useTextReveal.ts`

**Interfaces:**
- Consumes: `useReducedMotion` (Task 6).
- Produces: `registerGsap()` (idempotent GSAP + ScrollTrigger plugin registration, called once) from `gsap.ts`; `useScrollReveal<T extends HTMLElement>(options?: { y?: number; duration?: number }): RefObject<T>` — GSAP ScrollTrigger fade/rise-in-on-scroll, no-ops (renders immediately visible, no animation) when reduced motion is preferred; `useParallax<T extends HTMLElement>(speed?: number): RefObject<T>` — GSAP ScrollTrigger-driven parallax translateY, no-ops under reduced motion; `useMagnetic<T extends HTMLElement>(strength?: number): RefObject<T>` — Framer-Motion-style pointer-following transform on hover, capped by `strength`, automatically inert on `(pointer: coarse)` devices (touch) regardless of reduced-motion (this is a pure hover affordance, not decorative motion, but touch devices have no hover state to trigger it anyway — the guard is belt-and-braces and testable); `useTextReveal<T extends HTMLElement>(): RefObject<T>` — GSAP stagger-reveal of a text element's characters/words, no-ops under reduced motion (renders full text immediately).

Of these four, `useMagnetic`'s touch-detection logic is pure and testable; the other three are DOM/GSAP-timeline side effects verified visually once used by real components (Tasks 9-13 and the next plan) — consistent with spec §12's scope for UI animation testing.

- [ ] **Step 1: Implement `src/animations/gsap.ts`**

```ts
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let registered = false;

export function registerGsap() {
  if (registered) return;
  gsap.registerPlugin(ScrollTrigger);
  registered = true;
}

export { gsap, ScrollTrigger };
```

- [ ] **Step 2: Implement `src/animations/useScrollReveal.ts`**

```ts
import { useEffect, useRef, type RefObject } from 'react';
import { gsap, ScrollTrigger, registerGsap } from './gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface Options {
  y?: number;
  duration?: number;
}

export function useScrollReveal<T extends HTMLElement>(options: Options = {}): RefObject<T> {
  const ref = useRef<T>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node || reducedMotion) return;

    registerGsap();
    const animation = gsap.fromTo(
      node,
      { opacity: 0, y: options.y ?? 32 },
      {
        opacity: 1,
        y: 0,
        duration: options.duration ?? 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: node, start: 'top 85%' },
      },
    );

    return () => {
      animation.scrollTrigger?.kill();
      animation.kill();
    };
  }, [reducedMotion, options.y, options.duration]);

  return ref;
}
```

- [ ] **Step 3: Implement `src/animations/useParallax.ts`**

```ts
import { useEffect, useRef, type RefObject } from 'react';
import { gsap, ScrollTrigger, registerGsap } from './gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function useParallax<T extends HTMLElement>(speed = 0.3): RefObject<T> {
  const ref = useRef<T>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node || reducedMotion) return;

    registerGsap();
    const animation = gsap.to(node, {
      yPercent: speed * 100,
      ease: 'none',
      scrollTrigger: { trigger: node, start: 'top bottom', end: 'bottom top', scrub: true },
    });

    return () => {
      animation.scrollTrigger?.kill();
      animation.kill();
    };
  }, [reducedMotion, speed]);

  return ref;
}
```

- [ ] **Step 4: Write the failing test for `useMagnetic`'s touch guard**

This test mounts a real component using the hook (rather than calling `renderHook` and manually poking `ref.current`, which would never trigger the effect against a real node) and spies on `HTMLElement.prototype.addEventListener` to verify whether `pointermove` was actually attached.

```tsx
// src/animations/useMagnetic.test.ts
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render } from '@testing-library/react';
import { useMagnetic } from './useMagnetic';

function TestButton() {
  const ref = useMagnetic<HTMLButtonElement>();
  return <button ref={ref}>Test</button>;
}

describe('useMagnetic', () => {
  afterEach(() => vi.restoreAllMocks());

  it('does not attach a pointermove listener on a coarse-pointer (touch) device', () => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('coarse'),
      media: query,
    }));
    const addEventListenerSpy = vi.spyOn(HTMLElement.prototype, 'addEventListener');

    render(<TestButton />);

    const pointerMoveCalls = addEventListenerSpy.mock.calls.filter(([type]) => type === 'pointermove');
    expect(pointerMoveCalls).toHaveLength(0);
  });

  it('attaches a pointermove listener on a fine-pointer (mouse) device', () => {
    window.matchMedia = vi.fn().mockImplementation(() => ({ matches: false, media: '' }));
    const addEventListenerSpy = vi.spyOn(HTMLElement.prototype, 'addEventListener');

    render(<TestButton />);

    const pointerMoveCalls = addEventListenerSpy.mock.calls.filter(([type]) => type === 'pointermove');
    expect(pointerMoveCalls).toHaveLength(1);
  });
});
```

- [ ] **Step 5: Run test to verify it fails**

Run: `npm test`
Expected: FAIL — `useMagnetic.ts` doesn't exist.

- [ ] **Step 6: Implement `src/animations/useMagnetic.ts`**

```ts
import { useEffect, useRef, type RefObject } from 'react';
import { gsap } from './gsap';

function isCoarsePointer(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
}

export function useMagnetic<T extends HTMLElement>(strength = 24): RefObject<T> {
  const ref = useRef<T>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || isCoarsePointer()) return;

    function handleMove(event: PointerEvent) {
      const rect = node!.getBoundingClientRect();
      const x = event.clientX - (rect.left + rect.width / 2);
      const y = event.clientY - (rect.top + rect.height / 2);
      gsap.to(node, { x: x * (strength / 100), y: y * (strength / 100), duration: 0.3, ease: 'power2.out' });
    }

    function handleLeave() {
      gsap.to(node, { x: 0, y: 0, duration: 0.4, ease: 'power2.out' });
    }

    node.addEventListener('pointermove', handleMove);
    node.addEventListener('pointerleave', handleLeave);
    return () => {
      node.removeEventListener('pointermove', handleMove);
      node.removeEventListener('pointerleave', handleLeave);
    };
  }, [strength]);

  return ref;
}
```

- [ ] **Step 7: Run test to verify it passes**

Run: `npm test`
Expected: PASS.

- [ ] **Step 8: Implement `src/animations/useTextReveal.ts`**

```ts
import { useEffect, useRef, type RefObject } from 'react';
import { gsap, registerGsap } from './gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function useTextReveal<T extends HTMLElement>(): RefObject<T> {
  const ref = useRef<T>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node || reducedMotion) return;

    registerGsap();
    const words = node.textContent?.split(' ') ?? [];
    node.innerHTML = words
      .map((word) => `<span style="display:inline-block;opacity:0;transform:translateY(1em)">${word}</span>`)
      .join(' ');

    const spans = node.querySelectorAll('span');
    const animation = gsap.to(spans, {
      opacity: 1,
      y: 0,
      duration: 0.6,
      stagger: 0.04,
      ease: 'power3.out',
    });

    return () => {
      animation.kill();
    };
  }, [reducedMotion]);

  return ref;
}
```

- [ ] **Step 9: Verify the build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 10: Commit**

```bash
git add src/animations
git commit -m "Add GSAP scroll animation hooks and magnetic-hover utility"
```

---

## Task 9: Core design-system components — Button, Badge, Container, SectionHeading

**Files:**
- Create: `src/components/Button.tsx`
- Create: `src/components/Button.test.tsx`
- Create: `src/components/Badge.tsx`
- Create: `src/components/Container.tsx`
- Create: `src/components/SectionHeading.tsx`
- Create: `src/components/MagneticButton.tsx`

**Interfaces:**
- Consumes: `useMagnetic` (Task 8), `clsx`.
- Produces: `Button` (props: `variant: 'primary' | 'secondary' | 'ghost'`, standard button props, forwards `children`), `Badge` (props: `children`, `variant?: 'default' | 'outline'`), `Container` (props: `children`, `className?`, max-width wrapper with consistent horizontal padding), `SectionHeading` (props: `eyebrow?: string`, `title: string`, `align?: 'left' | 'center'`), `MagneticButton` (wraps `Button` with `useMagnetic` applied to its ref).

- [ ] **Step 1: Write the failing test for `Button`** (the one component here with real prop-driven logic worth testing)

```tsx
// src/components/Button.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './Button';

describe('Button', () => {
  it('renders its children', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole('button', { name: 'Click me' })).toBeInTheDocument();
  });

  it('applies the variant class', () => {
    render(<Button variant="secondary">Go</Button>);
    expect(screen.getByRole('button')).toHaveClass('btn-secondary');
  });

  it('calls onClick when clicked', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Go</Button>);
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('respects the disabled prop', () => {
    render(<Button disabled>Go</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL — `Button.tsx` doesn't exist.

- [ ] **Step 3: Implement `src/components/Button.tsx`**

```tsx
import { type ButtonHTMLAttributes, forwardRef } from 'react';
import clsx from 'clsx';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'btn-primary bg-accent text-bg hover:opacity-90',
  secondary: 'btn-secondary border border-border text-fg hover:bg-bg-surface',
  ghost: 'btn-ghost text-fg-muted hover:text-fg',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', className, children, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      className={clsx(
        'inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50 disabled:pointer-events-none',
        VARIANT_CLASSES[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
});
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Implement `src/components/Badge.tsx`**

```tsx
import type { ReactNode } from 'react';
import clsx from 'clsx';

interface BadgeProps {
  children: ReactNode;
  variant?: 'default' | 'outline';
  className?: string;
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-3 py-1 text-xs font-medium tracking-wide',
        variant === 'default' && 'bg-bg-surface text-fg-muted',
        variant === 'outline' && 'border border-border text-fg-muted',
        className,
      )}
    >
      {children}
    </span>
  );
}
```

- [ ] **Step 6: Implement `src/components/Container.tsx`**

```tsx
import type { ReactNode } from 'react';
import clsx from 'clsx';

interface ContainerProps {
  children: ReactNode;
  className?: string;
}

export function Container({ children, className }: ContainerProps) {
  return <div className={clsx('mx-auto w-full max-w-6xl px-6 md:px-10', className)}>{children}</div>;
}
```

- [ ] **Step 7: Implement `src/components/SectionHeading.tsx`**

```tsx
interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  align?: 'left' | 'center';
}

export function SectionHeading({ eyebrow, title, align = 'left' }: SectionHeadingProps) {
  return (
    <div className={align === 'center' ? 'text-center' : 'text-left'}>
      {eyebrow && (
        <p className="mb-3 font-body text-xs font-medium uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
      )}
      <h2 className="font-heading text-4xl font-semibold tracking-tight text-fg md:text-5xl">{title}</h2>
    </div>
  );
}
```

- [ ] **Step 8: Implement `src/components/MagneticButton.tsx`**

```tsx
import { type ButtonHTMLAttributes } from 'react';
import { useMagnetic } from '@/animations/useMagnetic';
import { Button } from './Button';

interface MagneticButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
}

export function MagneticButton(props: MagneticButtonProps) {
  const ref = useMagnetic<HTMLButtonElement>();
  return <Button ref={ref} {...props} />;
}
```

- [ ] **Step 9: Verify the build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 10: Commit**

```bash
git add src/components/Button.tsx src/components/Button.test.tsx src/components/Badge.tsx src/components/Container.tsx src/components/SectionHeading.tsx src/components/MagneticButton.tsx
git commit -m "Add core design-system components: Button, Badge, Container, SectionHeading, MagneticButton"
```

---

## Task 10: Content-display components — ProjectCard, ExperienceItem, SkillTag, Reveal, AnimatedText

**Files:**
- Create: `src/components/Reveal.tsx`
- Create: `src/components/AnimatedText.tsx`
- Create: `src/components/ProjectCard.tsx`
- Create: `src/components/ExperienceItem.tsx`
- Create: `src/components/SkillTag.tsx`
- Create: `src/components/SkillTag.test.tsx`

**Interfaces:**
- Consumes: `useScrollReveal`, `useTextReveal` (Task 8), `Badge` (Task 9), `Project`, `Experience`, `Skill` types (Task 3).
- Produces: `Reveal` (props: `children`, `y?`, wraps `useScrollReveal`, generic scroll-in wrapper for any content); `AnimatedText` (props: `children: string`, `as?: 'h1'|'h2'|'p'`, wraps `useTextReveal`); `ProjectCard` (props: `project: Project`, `onClick?`, Framer Motion hover lift); `ExperienceItem` (props: `experience: Experience`, `expanded: boolean`, `onToggle: () => void`); `SkillTag` (props: `skill: Skill`, renders name + a Lucide icon resolved by name, hover tooltip-style detail).

- [ ] **Step 1: Implement `src/components/Reveal.tsx`**

```tsx
import type { ReactNode } from 'react';
import { useScrollReveal } from '@/animations/useScrollReveal';

interface RevealProps {
  children: ReactNode;
  y?: number;
  className?: string;
}

export function Reveal({ children, y, className }: RevealProps) {
  const ref = useScrollReveal<HTMLDivElement>({ y });
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
```

- [ ] **Step 2: Implement `src/components/AnimatedText.tsx`**

```tsx
import { useTextReveal } from '@/animations/useTextReveal';

interface AnimatedTextProps {
  children: string;
  as?: 'h1' | 'h2' | 'p';
  className?: string;
}

export function AnimatedText({ children, as = 'p', className }: AnimatedTextProps) {
  const ref = useTextReveal<HTMLHeadingElement | HTMLParagraphElement>();
  const Tag = as;
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
```

- [ ] **Step 3: Implement `src/components/ProjectCard.tsx`**

```tsx
import { motion } from 'framer-motion';
import { Badge } from './Badge';
import type { Project } from '@/types';

interface ProjectCardProps {
  project: Project;
  onClick?: () => void;
}

export function ProjectCard({ project, onClick }: ProjectCardProps) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      className="grain block w-full rounded-2xl border border-border bg-bg-surface p-8 text-left"
    >
      <p className="mb-2 text-xs uppercase tracking-[0.2em] text-fg-muted">{project.category}</p>
      <h3 className="font-heading text-2xl font-semibold text-fg">{project.name}</h3>
      <p className="mt-3 text-sm text-fg-muted">{project.description}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {project.technologies.map((tech) => (
          <Badge key={tech}>{tech}</Badge>
        ))}
      </div>
    </motion.button>
  );
}
```

- [ ] **Step 4: Implement `src/components/ExperienceItem.tsx`**

```tsx
import { AnimatePresence, motion } from 'framer-motion';
import { Badge } from './Badge';
import type { Experience } from '@/types';

interface ExperienceItemProps {
  experience: Experience;
  expanded: boolean;
  onToggle: () => void;
}

function formatRange(start: string, end: string | null): string {
  return `${start} — ${end ?? 'Present'}`;
}

export function ExperienceItem({ experience, expanded, onToggle }: ExperienceItemProps) {
  return (
    <div className="border-b border-border py-8">
      <button onClick={onToggle} className="flex w-full items-start justify-between gap-6 text-left">
        <div>
          <h3 className="font-heading text-xl font-semibold text-fg">{experience.position}</h3>
          <p className="mt-1 text-fg-muted">{experience.company}</p>
        </div>
        <span className="whitespace-nowrap text-sm text-fg-muted">
          {formatRange(experience.startDate, experience.endDate)}
        </span>
      </button>
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <p className="mt-4 text-fg-muted">{experience.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {experience.technologies.map((tech) => (
                <Badge key={tech} variant="outline">
                  {tech}
                </Badge>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
```

- [ ] **Step 5: Write the failing test for `SkillTag`** (icon resolution is real logic worth testing)

```tsx
// src/components/SkillTag.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SkillTag } from './SkillTag';
import type { Skill } from '@/types';

const baseSkill: Skill = {
  id: 1,
  name: 'React.js',
  category: 'Frontend',
  level: 'advanced',
  icon: 'code',
  sortOrder: 0,
  createdAt: '',
  updatedAt: '',
};

describe('SkillTag', () => {
  it('renders the skill name', () => {
    render(<SkillTag skill={baseSkill} />);
    expect(screen.getByText('React.js')).toBeInTheDocument();
  });

  it('falls back to a default icon for an unknown icon name', () => {
    render(<SkillTag skill={{ ...baseSkill, icon: 'not-a-real-icon' }} />);
    expect(screen.getByText('React.js')).toBeInTheDocument();
  });
});
```

- [ ] **Step 6: Run test to verify it fails**

Run: `npm test`
Expected: FAIL — `SkillTag.tsx` doesn't exist.

- [ ] **Step 7: Implement `src/components/SkillTag.tsx`**

```tsx
import { Code, Server, Database, Wrench, Sparkles, type LucideIcon } from 'lucide-react';
import type { Skill } from '@/types';

const ICON_MAP: Record<string, LucideIcon> = {
  code: Code,
  server: Server,
  database: Database,
  wrench: Wrench,
};

interface SkillTagProps {
  skill: Skill;
}

export function SkillTag({ skill }: SkillTagProps) {
  const Icon = ICON_MAP[skill.icon] ?? Sparkles;
  return (
    <div className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm text-fg-muted transition-colors hover:border-accent hover:text-fg">
      <Icon size={16} aria-hidden="true" />
      <span>{skill.name}</span>
    </div>
  );
}
```

- [ ] **Step 8: Run test to verify it passes**

Run: `npm test`
Expected: PASS.

- [ ] **Step 9: Verify the build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 10: Commit**

```bash
git add src/components/Reveal.tsx src/components/AnimatedText.tsx src/components/ProjectCard.tsx src/components/ExperienceItem.tsx src/components/SkillTag.tsx src/components/SkillTag.test.tsx
git commit -m "Add content-display components: ProjectCard, ExperienceItem, SkillTag, Reveal, AnimatedText"
```

---

## Task 11: Modal and LoadingScreen

**Files:**
- Create: `src/components/Modal.tsx`
- Create: `src/components/Modal.test.tsx`
- Create: `src/components/LoadingScreen.tsx`

**Interfaces:**
- Produces: `Modal` (props: `open: boolean`, `onClose: () => void`, `children`, — traps focus, closes on Escape and backdrop click, renders via a portal); `LoadingScreen` (props: `onComplete: () => void`, shows a brief name + progress animation, calls `onComplete` after ~1.2s or immediately if `prefers-reduced-motion`).

- [ ] **Step 1: Write the failing tests for `Modal`** (its open/close/escape logic is real, testable behavior)

```tsx
// src/components/Modal.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Modal } from './Modal';

describe('Modal', () => {
  it('renders nothing when closed', () => {
    render(
      <Modal open={false} onClose={vi.fn()}>
        <p>Content</p>
      </Modal>,
    );
    expect(screen.queryByText('Content')).not.toBeInTheDocument();
  });

  it('renders children when open', () => {
    render(
      <Modal open onClose={vi.fn()}>
        <p>Content</p>
      </Modal>,
    );
    expect(screen.getByText('Content')).toBeInTheDocument();
  });

  it('calls onClose when the backdrop is clicked', async () => {
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose}>
        <p>Content</p>
      </Modal>,
    );
    await userEvent.click(screen.getByTestId('modal-backdrop'));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('calls onClose when Escape is pressed', async () => {
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose}>
        <p>Content</p>
      </Modal>,
    );
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledOnce();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL — `Modal.tsx` doesn't exist.

- [ ] **Step 3: Implement `src/components/Modal.tsx`**

```tsx
import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}

export function Modal({ open, onClose, children }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          data-testid="modal-backdrop"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            onClick={(event) => event.stopPropagation()}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-bg-surface p-8"
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Implement `src/components/LoadingScreen.tsx`**

```tsx
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface LoadingScreenProps {
  onComplete: () => void;
}

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [visible, setVisible] = useState(true);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const delay = reducedMotion ? 0 : 1200;
    const timer = setTimeout(() => {
      setVisible(false);
      onComplete();
    }, delay);
    return () => clearTimeout(timer);
  }, [reducedMotion, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-bg"
        >
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="font-heading text-2xl tracking-tight text-fg"
          >
            Pragati Prabhu
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

- [ ] **Step 6: Verify the build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/components/Modal.tsx src/components/Modal.test.tsx src/components/LoadingScreen.tsx
git commit -m "Add Modal and LoadingScreen components"
```

---

## Task 12: Custom cursor

**Files:**
- Create: `src/components/Cursor.tsx`
- Create: `src/components/shouldEnableCursor.ts`
- Create: `src/components/shouldEnableCursor.test.ts`

**Interfaces:**
- Produces: `shouldEnableCursor(): boolean` — pure function checking `!window.matchMedia('(pointer: coarse)').matches` (testable); `Cursor` component — a fixed-position dot/ring that follows the pointer with a slight lag (via `requestAnimationFrame` lerp, not GSAP, since it's a continuous per-frame follow rather than a triggered animation), expands on hover over `[data-cursor="hover"]` elements, renders `null` entirely when `shouldEnableCursor()` is false (never mounts on touch devices — never blocks interaction).

- [ ] **Step 1: Write the failing test**

```ts
// src/components/shouldEnableCursor.test.ts
import { describe, it, expect, vi, afterEach } from 'vitest';
import { shouldEnableCursor } from './shouldEnableCursor';

describe('shouldEnableCursor', () => {
  afterEach(() => vi.restoreAllMocks());

  it('returns false on a coarse-pointer (touch) device', () => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('coarse'),
      media: query,
    }));
    expect(shouldEnableCursor()).toBe(false);
  });

  it('returns true on a fine-pointer (mouse) device', () => {
    window.matchMedia = vi.fn().mockImplementation(() => ({ matches: false, media: '' }));
    expect(shouldEnableCursor()).toBe(true);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL — `shouldEnableCursor.ts` doesn't exist.

- [ ] **Step 3: Implement `src/components/shouldEnableCursor.ts`**

```ts
export function shouldEnableCursor(): boolean {
  if (typeof window === 'undefined') return false;
  return !window.matchMedia('(pointer: coarse)').matches;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Implement `src/components/Cursor.tsx`**

```tsx
import { useEffect, useRef, useState } from 'react';
import { shouldEnableCursor } from './shouldEnableCursor';

export function Cursor() {
  const [enabled] = useState(shouldEnableCursor);
  const [hovering, setHovering] = useState(false);
  const dotRef = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!enabled) return;

    document.body.classList.add('custom-cursor-active');

    function handlePointerMove(event: PointerEvent) {
      target.current = { x: event.clientX, y: event.clientY };
      const hoverTarget = (event.target as HTMLElement).closest('[data-cursor="hover"]');
      setHovering(Boolean(hoverTarget));
    }

    let frame: number;
    function tick() {
      current.current.x += (target.current.x - current.current.x) * 0.2;
      current.current.y += (target.current.y - current.current.y) * 0.2;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${current.current.x}px, ${current.current.y}px, 0)`;
      }
      frame = requestAnimationFrame(tick);
    }

    window.addEventListener('pointermove', handlePointerMove);
    frame = requestAnimationFrame(tick);
    return () => {
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('pointermove', handlePointerMove);
      cancelAnimationFrame(frame);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[200] -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent transition-[width,height] duration-200"
      style={{ width: hovering ? 48 : 10, height: hovering ? 48 : 10 }}
    />
  );
}
```

- [ ] **Step 6: Verify the build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/components/Cursor.tsx src/components/shouldEnableCursor.ts src/components/shouldEnableCursor.test.ts
git commit -m "Add custom cursor, disabled on touch devices"
```

---

## Task 13: Active-section tracking, Navbar, Footer

**Files:**
- Create: `src/hooks/useActiveSection.ts`
- Create: `src/hooks/useActiveSection.test.ts`
- Create: `src/config/nav.ts`
- Create: `src/components/Navbar.tsx`
- Create: `src/components/Footer.tsx`

**Interfaces:**
- Consumes: `useSocialLinks` (Task 5), `Container`, `MagneticButton` (Task 9).
- Produces: `useActiveSection(sectionIds: string[]): string | null` — given a list of section element IDs, tracks which is currently most visible via `IntersectionObserver` and returns its ID (the observer wiring is a side effect, but the "which entry wins" resolution is pure and tested separately as `pickMostVisibleSection`); `NAV_ITEMS: { id: string; label: string }[]` from `config/nav.ts` (Home/About/Experience/Projects/Skills/Education/Contact); `Navbar` (sticky, glass effect on scroll, active-section indicator, mobile menu, admin excluded per spec §9); `Footer` (name, title, social links from `useSocialLinks`, email, copyright, back-to-top).

- [ ] **Step 1: Write the failing test for the pure resolution logic**

```ts
// src/hooks/useActiveSection.test.ts
import { describe, it, expect } from 'vitest';
import { pickMostVisibleSection } from './useActiveSection';

describe('pickMostVisibleSection', () => {
  it('returns the id of the entry with the highest intersection ratio among intersecting entries', () => {
    const entries = [
      { target: { id: 'about' }, isIntersecting: true, intersectionRatio: 0.4 },
      { target: { id: 'experience' }, isIntersecting: true, intersectionRatio: 0.8 },
      { target: { id: 'projects' }, isIntersecting: false, intersectionRatio: 0 },
    ] as unknown as IntersectionObserverEntry[];

    expect(pickMostVisibleSection(entries, 'about')).toBe('experience');
  });

  it('falls back to the previous active id when nothing is intersecting', () => {
    const entries = [
      { target: { id: 'about' }, isIntersecting: false, intersectionRatio: 0 },
    ] as unknown as IntersectionObserverEntry[];

    expect(pickMostVisibleSection(entries, 'about')).toBe('about');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL — `useActiveSection.ts` doesn't exist.

- [ ] **Step 3: Implement `src/hooks/useActiveSection.ts`**

```ts
import { useEffect, useState } from 'react';

export function pickMostVisibleSection(
  entries: IntersectionObserverEntry[],
  previous: string | null,
): string | null {
  const visible = entries.filter((entry) => entry.isIntersecting);
  if (visible.length === 0) return previous;
  const mostVisible = visible.reduce((best, entry) =>
    entry.intersectionRatio > best.intersectionRatio ? entry : best,
  );
  return mostVisible.target.id;
}

export function useActiveSection(sectionIds: string[]): string | null {
  const [active, setActive] = useState<string | null>(sectionIds[0] ?? null);

  useEffect(() => {
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => setActive((prev) => pickMostVisibleSection(entries, prev)),
      { threshold: [0.25, 0.5, 0.75] },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sectionIds]);

  return active;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Implement `src/config/nav.ts`**

```ts
export interface NavItem {
  id: string;
  label: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
];

// A stable, module-level reference — `useActiveSection`'s effect is keyed on this
// array's identity, so deriving it inline in a component (`NAV_ITEMS.map(...)`)
// would create a new array every render and tear down/rebuild the
// IntersectionObserver on every render for no reason.
export const NAV_SECTION_IDS: string[] = NAV_ITEMS.map((item) => item.id);
```

- [ ] **Step 6: Implement `src/components/Navbar.tsx`**

```tsx
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import clsx from 'clsx';
import { Container } from './Container';
import { NAV_ITEMS, NAV_SECTION_IDS } from '@/config/nav';
import { useActiveSection } from '@/hooks/useActiveSection';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const active = useActiveSection(NAV_SECTION_IDS);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 24);
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={clsx(
        'fixed inset-x-0 top-0 z-40 transition-colors duration-300',
        scrolled && 'border-b border-border bg-bg/70 backdrop-blur-md',
      )}
    >
      <Container className="flex h-16 items-center justify-between">
        <a href="#home" className="font-heading text-lg font-semibold text-fg">
          PP
        </a>
        <nav className="hidden gap-8 md:flex" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={clsx(
                'text-sm transition-colors',
                active === item.id ? 'text-accent' : 'text-fg-muted hover:text-fg',
              )}
              aria-current={active === item.id ? 'true' : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <button
          className="text-fg md:hidden"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X /> : <Menu />}
        </button>
      </Container>
      {mobileOpen && (
        <nav className="border-t border-border bg-bg px-6 py-4 md:hidden" aria-label="Mobile">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => setMobileOpen(false)}
              className="block py-3 text-base text-fg"
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
```

- [ ] **Step 7: Implement `src/components/Footer.tsx`**

```tsx
import { Github, Linkedin, Mail, ArrowUp } from 'lucide-react';
import { Container } from './Container';
import { useSocialLinks } from '@/api/socialLinks';

const PLATFORM_ICONS: Record<string, typeof Github> = {
  github: Github,
  linkedin: Linkedin,
  email: Mail,
};

export function Footer() {
  const { data: socialLinks = [] } = useSocialLinks();

  return (
    <footer className="border-t border-border py-12">
      <Container className="flex flex-col items-center gap-6 text-center">
        <div>
          <p className="font-heading text-lg text-fg">Pragati Prabhu</p>
          <p className="text-sm text-fg-muted">Full Stack Developer</p>
        </div>
        <div className="flex gap-6">
          {socialLinks.map((link) => {
            const Icon = PLATFORM_ICONS[link.platform] ?? Mail;
            return (
              <a
                key={link.id}
                href={link.url}
                target={link.platform === 'email' ? undefined : '_blank'}
                rel="noreferrer"
                aria-label={link.platform}
                className="text-fg-muted transition-colors hover:text-fg"
              >
                <Icon size={20} />
              </a>
            );
          })}
        </div>
        <p className="text-xs text-fg-muted">© {new Date().getFullYear()} Pragati Prabhu. All rights reserved.</p>
        <a href="#home" className="flex items-center gap-1 text-xs text-fg-muted hover:text-fg">
          <ArrowUp size={14} /> Back to top
        </a>
      </Container>
    </footer>
  );
}
```

- [ ] **Step 8: Verify the build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add src/hooks/useActiveSection.ts src/hooks/useActiveSection.test.ts src/config/nav.ts src/components/Navbar.tsx src/components/Footer.tsx
git commit -m "Add active-section tracking, Navbar, and Footer"
```

---

## Task 14: App shell assembly, routing, Vercel config, and README

**Files:**
- Modify: `src/App.tsx`
- Create: `src/App.test.tsx` (modify existing)
- Create: `src/pages/Home.tsx`
- Create: `vercel.json`
- Create: `README.md`

**Interfaces:**
- Consumes: everything from Tasks 1-13.
- Produces: `App` — wraps `QueryClientProvider` + `BrowserRouter`, renders `LoadingScreen` once then the app shell (`Cursor`, `Navbar`, routed `<Routes>`, `Footer`), calls `useTheme()` at the top so theming is active before the rest of the app paints; `Home` page — currently just a placeholder `<div id="home">` (real sections are the next plan's job) so routing/shell can be verified end-to-end now.

- [ ] **Step 1: Implement `src/pages/Home.tsx`** (placeholder — the next plan replaces this body with real sections)

```tsx
export function Home() {
  return (
    <main>
      <section id="home" className="flex min-h-screen items-center justify-center">
        <p className="font-heading text-2xl text-fg-muted">Sections land in the next plan.</p>
      </section>
    </main>
  );
}
```

- [ ] **Step 2: Rewrite `src/App.tsx`**

```tsx
import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Cursor } from '@/components/Cursor';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { LoadingScreen } from '@/components/LoadingScreen';
import { Home } from '@/pages/Home';
import { useTheme } from '@/hooks/useTheme';

const queryClient = new QueryClient();

function Shell() {
  const [loaded, setLoaded] = useState(false);
  useTheme();

  return (
    <div data-testid="app-root">
      {!loaded && <LoadingScreen onComplete={() => setLoaded(true)} />}
      <Cursor />
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
      </Routes>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Shell />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
```

- [ ] **Step 3: Update `src/App.test.tsx`** to account for the now-heavier tree (it fetches from the network via TanStack Query, so the smoke test needs to tolerate that rather than assert on fetched content)

```tsx
// src/App.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

describe('App', () => {
  it('renders the app shell without crashing', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) } as Response),
    );
    render(<App />);
    expect(screen.getByTestId('app-root')).toBeInTheDocument();
  });
});
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test`
Expected: PASS (all tests, including this updated one).

- [ ] **Step 5: Create `vercel.json`** (SPA client-side routing needs a rewrite so deep links resolve to `index.html`)

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

- [ ] **Step 6: Write `README.md`** (repo root)

```markdown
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
```

- [ ] **Step 7: Run full verification**

Run: `npm run typecheck && npm run lint && npm test && npm run build`
Expected: all pass with zero errors.

- [ ] **Step 8: Manual dev-server check**

Run: `npm run dev`, open the printed local URL in a browser. Confirm: the loading screen briefly shows "Pragati Prabhu" then fades into the shell; the navbar is sticky and gains a blurred background on scroll; the custom cursor follows the pointer, hides the native OS cursor (via the `custom-cursor-active` body class), and expands over nav links (desktop only — confirm both the custom dot and the native-cursor hiding are absent on a touch-emulated viewport in devtools); the footer renders (social links may 404/fail if the backend isn't running locally — that's expected, verify the shell itself doesn't crash on that failure, i.e. `useSocialLinks` failing gracefully shows an empty footer link row rather than an error boundary crash). Stop the dev server after confirming.

- [ ] **Step 9: Commit**

```bash
git add src/App.tsx src/App.test.tsx src/pages/Home.tsx vercel.json README.md
git commit -m "Assemble app shell with routing, theming, loading screen; add Vercel config and README"
```

---

## Definition of done

- [ ] `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` all pass with zero errors.
- [ ] `npm run dev` renders a working shell: loading screen → navbar/cursor/footer, with theming applied from the (running) backend's `site_settings` and graceful degradation when the backend isn't reachable.
- [ ] Every component and hook from spec §18/§30's list that belongs in this plan exists and is exported: `Button`, `MagneticButton`, `Badge`, `Container`, `SectionHeading`, `ProjectCard`, `ExperienceItem`, `SkillTag`, `AnimatedText`, `Reveal`, `Modal`, `Navbar`, `Footer`, `Cursor`, `LoadingScreen`, `useScrollReveal`, `useMagnetic`, `useParallax`, `useTextReveal`.
- [ ] Custom cursor and magnetic hover are verifiably inert on a coarse-pointer (touch) device.
- [ ] `prefers-reduced-motion` degrades every animation hook to an immediate, non-animated state.
- [ ] No content is hardcoded in components — profile/experience/project/skill/education/social-link/settings data all flow through the Task 5 API hooks.
