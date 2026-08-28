# Portfolio Admin Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the admin dashboard's foundation on top of the completed public frontend: authentication (login, session check, logout, protected routes), the dashboard shell (sidebar layout, deliberately distinct from the public site's visual identity), reusable admin UI pieces (a generic data table), and the dashboard overview page — so the next plan (admin CRUD pages) has everything it needs to build each resource's management screen.

**Architecture:** Auth state flows through a `useAuth` hook wrapping `GET /api/admin/me` (a TanStack Query call that succeeds/fails based on the `admin_token` httpOnly cookie already set by the backend's login endpoint — no token handling in JS, the cookie does the work). A `ProtectedRoute` wrapper gates every `/admin/*` route except `/admin/login` itself. The admin UI is intentionally NOT built from the public site's design tokens (`--bg`/`--fg`/`--accent` etc.) — per spec §27 it must read as a professional SaaS dashboard, not a themed extension of the portfolio, so it uses plain Tailwind slate/blue utility classes directly. Admin forms use the same lightweight hand-rolled `useState` + validation-function pattern already proven in the public Contact form (Task 2 of the public-sections plan) rather than introducing `react-hook-form` as a new dependency — a deliberate simplification consistent with this project's YAGNI stance (spec §39): the existing pattern already works, is already tested, and a form library adds a new pattern to learn for no functional gain at this scale (a handful of straightforward CRUD forms).

**Tech Stack:** Same as the existing frontend (React, TypeScript, Vite, Tailwind, TanStack Query, React Router, Vitest + Testing Library) — no new dependencies.

**Spec:** `docs/superpowers/specs/2026-08-26-portfolio-design.md` (the spec's actual section numbering, verified directly against the file rather than trusting prior citations: relevant content is in §3 "Most important requirement — Admin panel", §4 "Admin authentication", §9 "Content Architecture" for the `SiteSettings`/etc. types already built, and the admin-dashboard-UI description embedded in §3's expansion — this plan cites concrete requirements by quoting them rather than by section number, since two prior plans' section citations turned out to be wrong and were only caught in final review)

## Global Constraints

- TypeScript strict mode on; no `any`.
- Admin routes are never linked from the public `Navbar`/`Footer` and are excluded from `robots.txt` (already done in the public-sections plan's Task 1 — verify it still holds, don't duplicate it).
- No content hardcoded — the admin UI reads/writes through the same typed API client and query hooks as the public site.
- Auth relies entirely on the backend's httpOnly `admin_token` cookie (`credentials: 'include'`, already the default in `apiFetch` from the frontend foundation) — never store a token in `localStorage`/JS-readable storage.
- Respect `prefers-reduced-motion` where animation is used (the admin UI should be mostly static/utilitarian per spec §27 — minimal animation is expected and correct here, not a gap).
- TDD only for real logic (auth-gate resolution, any pure derived values); presentational/layout components verified via dev-server check, consistent with the established testing philosophy.
- New files go under `src/admin/` (pages in `src/admin/pages/`, shared admin components in `src/admin/components/`) to keep the admin surface clearly separated from the public site's `src/components/`/`src/sections/`.

---

## Task 1: Auth API module and `useAuth` hook

**Files:**
- Create: `src/api/auth.ts`
- Create: `src/api/auth.test.ts`

**Interfaces:**
- Consumes: `apiFetch`, `ApiError` (frontend foundation's `src/api/client.ts`).
- Produces: `loginAdmin(email: string, password: string): Promise<{ email: string }>` (`POST /api/admin/login`); `logoutAdmin(): Promise<void>` (`POST /api/admin/logout`); `fetchCurrentAdmin(): Promise<{ email: string }>` (`GET /api/admin/me`); `useAuth(): { admin: { email: string } | undefined; isLoading: boolean; isAuthenticated: boolean }` — wraps `fetchCurrentAdmin` in `useQuery`, treating a 401 `ApiError` as "not authenticated" rather than a hard error (`isAuthenticated` is `true` only once the query succeeds); `useLoginMutation()` and `useLogoutMutation()` — `useMutation` wrappers that also invalidate the `['admin', 'me']` query key on success so `useAuth` re-checks immediately after login/logout.

- [ ] **Step 1: Write the failing tests**

```ts
// src/api/auth.test.ts
import { describe, it, expect, vi, afterEach } from 'vitest';
import * as client from './client';
import { loginAdmin, logoutAdmin, fetchCurrentAdmin } from './auth';

describe('auth API module', () => {
  afterEach(() => vi.restoreAllMocks());

  it('loginAdmin POSTs credentials to /api/admin/login', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue({ email: 'admin@example.com' });
    await loginAdmin('admin@example.com', 'password123');
    expect(spy).toHaveBeenCalledWith('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@example.com', password: 'password123' }),
    });
  });

  it('logoutAdmin POSTs to /api/admin/logout', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue(undefined);
    await logoutAdmin();
    expect(spy).toHaveBeenCalledWith('/api/admin/logout', { method: 'POST' });
  });

  it('fetchCurrentAdmin calls GET /api/admin/me', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue({ email: 'admin@example.com' });
    await fetchCurrentAdmin();
    expect(spy).toHaveBeenCalledWith('/api/admin/me');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL — `auth.ts` doesn't exist.

- [ ] **Step 3: Implement `src/api/auth.ts`**

```ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from './client';

interface AdminIdentity {
  email: string;
}

const ADMIN_ME_QUERY_KEY = ['admin', 'me'] as const;

export function loginAdmin(email: string, password: string): Promise<AdminIdentity> {
  return apiFetch<AdminIdentity>('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function logoutAdmin(): Promise<void> {
  return apiFetch<void>('/api/admin/logout', { method: 'POST' });
}

export function fetchCurrentAdmin(): Promise<AdminIdentity> {
  return apiFetch<AdminIdentity>('/api/admin/me');
}

export function useAuth() {
  const { data, isLoading, isSuccess } = useQuery({
    queryKey: ADMIN_ME_QUERY_KEY,
    queryFn: fetchCurrentAdmin,
    retry: false,
    staleTime: 0,
    throwOnError: false,
  });

  return {
    admin: data,
    isLoading,
    isAuthenticated: isSuccess,
  };
}

export function useLoginMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) => loginAdmin(email, password),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_ME_QUERY_KEY });
    },
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logoutAdmin,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_ME_QUERY_KEY });
    },
  });
}
```

Note: `useAuth` doesn't need to inspect the error type at all — `useQuery`'s default behavior (a rejected `queryFn` leaves `isSuccess: false`, `data: undefined`) already gives it the right shape (any failure, 401 or otherwise, means "not authenticated"). This project's `tsconfig.json` has `noUnusedLocals: true`, so don't import `ApiError` here unless you actually use it.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Verify the build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/api/auth.ts src/api/auth.test.ts
git commit -m "Add admin auth API module and useAuth/login/logout hooks"
```

---

## Task 2: Auth-gate resolution logic and `ProtectedRoute`

**Files:**
- Create: `src/admin/resolveAuthGate.ts`
- Create: `src/admin/resolveAuthGate.test.ts`
- Create: `src/admin/ProtectedRoute.tsx`

**Interfaces:**
- Consumes: `useAuth` (Task 1).
- Produces: `resolveAuthGate(isLoading: boolean, isAuthenticated: boolean): 'loading' | 'redirect' | 'allow'` — a pure function isolating the three-way branch so it's independently testable; `ProtectedRoute` — a component taking `children: ReactNode`, rendering a loading state while `resolveAuthGate` returns `'loading'`, redirecting to `/admin/login` (preserving the attempted path via `state`, so login can return the visitor to where they were headed) when it returns `'redirect'`, and rendering `children` when it returns `'allow'`.

- [ ] **Step 1: Write the failing test**

```ts
// src/admin/resolveAuthGate.test.ts
import { describe, it, expect } from 'vitest';
import { resolveAuthGate } from './resolveAuthGate';

describe('resolveAuthGate', () => {
  it('returns "loading" while the auth check is in flight', () => {
    expect(resolveAuthGate(true, false)).toBe('loading');
  });

  it('returns "allow" once loaded and authenticated', () => {
    expect(resolveAuthGate(false, true)).toBe('allow');
  });

  it('returns "redirect" once loaded and not authenticated', () => {
    expect(resolveAuthGate(false, false)).toBe('redirect');
  });

  it('prioritizes "loading" even if isAuthenticated is stale-true while still loading', () => {
    expect(resolveAuthGate(true, true)).toBe('loading');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL — `resolveAuthGate.ts` doesn't exist.

- [ ] **Step 3: Implement `src/admin/resolveAuthGate.ts`**

```ts
export type AuthGateResult = 'loading' | 'redirect' | 'allow';

export function resolveAuthGate(isLoading: boolean, isAuthenticated: boolean): AuthGateResult {
  if (isLoading) return 'loading';
  return isAuthenticated ? 'allow' : 'redirect';
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Implement `src/admin/ProtectedRoute.tsx`**

No dedicated test — this component is a thin wrapper around the already-tested `resolveAuthGate` plus `useAuth` (already tested indirectly via `auth.test.ts`'s coverage of what it queries) and `react-router-dom`'s `Navigate`, consistent with the established pattern of not re-testing already-tested logic through a presentational wrapper.

```tsx
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/api/auth';
import { resolveAuthGate } from './resolveAuthGate';

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isLoading, isAuthenticated } = useAuth();
  const location = useLocation();
  const gate = resolveAuthGate(isLoading, isAuthenticated);

  if (gate === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-slate-500">Checking session…</p>
      </div>
    );
  }

  if (gate === 'redirect') {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
```

- [ ] **Step 6: Verify the build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/admin/resolveAuthGate.ts src/admin/resolveAuthGate.test.ts src/admin/ProtectedRoute.tsx
git commit -m "Add auth-gate resolution logic and ProtectedRoute wrapper"
```

---

## Task 3: AdminLogin page

**Files:**
- Create: `src/admin/pages/AdminLogin.tsx`

**Interfaces:**
- Consumes: `useLoginMutation` (Task 1), `useAuth` (Task 1, to redirect away if already logged in), `useNavigate`/`useLocation` (react-router).
- Produces: `AdminLogin` — email/password form, calls the login mutation on submit, redirects to the originally-attempted path (from `location.state.from`) or `/admin` on success, shows an inline error on failure, disables the submit button while pending. No dedicated test — thin composition of already-tested pieces plus the same hand-rolled form pattern already proven in the public Contact form.

- [ ] **Step 1: Implement `src/admin/pages/AdminLogin.tsx`**

```tsx
import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth, useLoginMutation } from '@/api/auth';
import { ApiError } from '@/api/client';

interface LocationState {
  from?: { pathname: string };
}

export function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { isAuthenticated, isLoading } = useAuth();
  const mutation = useLoginMutation();
  const navigate = useNavigate();
  const location = useLocation();

  if (!isLoading && isAuthenticated) {
    const from = (location.state as LocationState | null)?.from?.pathname ?? '/admin';
    return <Navigate to={from} replace />;
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    mutation.mutate(
      { email, password },
      {
        onSuccess: () => {
          const from = (location.state as LocationState | null)?.from?.pathname ?? '/admin';
          navigate(from, { replace: true });
        },
      },
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
      <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-xl font-semibold text-slate-900">Admin sign in</h1>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-email" className="mb-1.5 block text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label htmlFor="admin-password" className="mb-1.5 block text-sm font-medium text-slate-700">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
          >
            {mutation.isPending ? 'Signing in…' : 'Sign in'}
          </button>
          {mutation.isError && (
            <p role="alert" className="text-center text-sm text-red-600">
              {mutation.error instanceof ApiError ? mutation.error.message : 'Sign in failed. Please try again.'}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify the build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/admin/pages/AdminLogin.tsx
git commit -m "Add AdminLogin page"
```

---

## Task 4: AdminLayout shell

**Files:**
- Create: `src/admin/AdminLayout.tsx`
- Create: `src/admin/adminNav.ts`

**Interfaces:**
- Consumes: `useAuth`, `useLogoutMutation` (Task 1), `useNavigate`/`NavLink`/`Outlet` (react-router).
- Produces: `ADMIN_NAV_ITEMS: { path: string; label: string; icon: LucideIcon }[]` (Dashboard, Profile, Social Links, Experience, Projects, Skills, Education, Settings, Messages); `AdminLayout` — sidebar (nav items, active-state highlighting via `NavLink`'s built-in `isActive`), a top bar showing the logged-in admin's email + a logout button, and a content area rendering `<Outlet />` for nested routes. Deliberately styled with plain slate/blue Tailwind utilities, not the public site's `--bg`/`--fg`/`--accent` tokens.

- [ ] **Step 1: Implement `src/admin/adminNav.ts`**

```ts
import {
  LayoutDashboard,
  User,
  Link2,
  Briefcase,
  FolderKanban,
  Sparkles,
  GraduationCap,
  Settings,
  Mail,
  type LucideIcon,
} from 'lucide-react';

export interface AdminNavItem {
  path: string;
  label: string;
  icon: LucideIcon;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/profile', label: 'Profile', icon: User },
  { path: '/admin/social-links', label: 'Social Links', icon: Link2 },
  { path: '/admin/experience', label: 'Experience', icon: Briefcase },
  { path: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { path: '/admin/skills', label: 'Skills', icon: Sparkles },
  { path: '/admin/education', label: 'Education', icon: GraduationCap },
  { path: '/admin/settings', label: 'Settings', icon: Settings },
  { path: '/admin/messages', label: 'Messages', icon: Mail },
];
```

- [ ] **Step 2: Implement `src/admin/AdminLayout.tsx`**

No dedicated test — presentational shell wiring already-tested `useAuth`/`useLogoutMutation`, verified via dev-server check.

```tsx
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth, useLogoutMutation } from '@/api/auth';
import { ADMIN_NAV_ITEMS } from './adminNav';

export function AdminLayout() {
  const { admin } = useAuth();
  const logoutMutation = useLogoutMutation();
  const navigate = useNavigate();

  function handleLogout() {
    logoutMutation.mutate(undefined, {
      onSuccess: () => navigate('/admin/login', { replace: true }),
    });
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="w-64 shrink-0 border-r border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-5">
          <p className="font-semibold text-slate-900">Portfolio Admin</p>
        </div>
        <nav className="space-y-1 px-3 py-4">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/admin'}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'
                  }`
                }
              >
                <Icon size={18} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </aside>
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <p className="text-sm text-slate-500">{admin?.email}</p>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            <LogOut size={16} /> Log out
          </button>
        </header>
        <main className="flex-1 p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Verify the build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/admin/AdminLayout.tsx src/admin/adminNav.ts
git commit -m "Add AdminLayout shell with sidebar nav and logout"
```

---

## Task 5: Reusable admin data table

**Files:**
- Create: `src/admin/components/AdminTable.tsx`
- Create: `src/admin/components/EmptyState.tsx`

**Interfaces:**
- Produces: `AdminTable<T>` — generic component taking `columns: { key: string; header: string; render?: (row: T) => ReactNode }[]`, `rows: T[]`, `getRowId: (row: T) => string | number`, `onEdit?: (row: T) => void`, `onDelete?: (row: T) => void`, `isLoading?: boolean`, `emptyMessage?: string` — renders a table with edit/delete action buttons per row when the corresponding callback is provided, a loading state, and an empty state (via `EmptyState`) when `rows` is empty and not loading. `EmptyState` — a small reusable "nothing here yet" message component, also usable standalone (e.g. by the Messages page in the next plan). No dedicated test — this is the one deliberately generic abstraction in the admin UI (justified: 6 upcoming CRUD pages in the next plan all need an identical list/edit/delete table shape, so building it once here is the right call, not premature abstraction), verified via dev-server check once real pages use it in the next plan.

- [ ] **Step 1: Implement `src/admin/components/EmptyState.tsx`**

```tsx
interface EmptyStateProps {
  message: string;
}

export function EmptyState({ message }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 py-16 text-center">
      <p className="text-sm text-slate-500">{message}</p>
    </div>
  );
}
```

- [ ] **Step 2: Implement `src/admin/components/AdminTable.tsx`**

```tsx
import type { ReactNode } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { EmptyState } from './EmptyState';

interface AdminTableColumn<T> {
  key: string;
  header: string;
  render?: (row: T) => ReactNode;
}

interface AdminTableProps<T> {
  columns: AdminTableColumn<T>[];
  rows: T[];
  getRowId: (row: T) => string | number;
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
  isLoading?: boolean;
  emptyMessage?: string;
}

export function AdminTable<T extends Record<string, unknown>>({
  columns,
  rows,
  getRowId,
  onEdit,
  onDelete,
  isLoading,
  emptyMessage = 'Nothing here yet.',
}: AdminTableProps<T>) {
  if (isLoading) {
    return <p className="py-8 text-center text-sm text-slate-500">Loading…</p>;
  }

  if (rows.length === 0) {
    return <EmptyState message={emptyMessage} />;
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50">
          <tr>
            {columns.map((column) => (
              <th key={column.key} className="px-4 py-3 font-medium text-slate-600">
                {column.header}
              </th>
            ))}
            {(onEdit || onDelete) && <th className="px-4 py-3 text-right font-medium text-slate-600">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={getRowId(row)} className="border-b border-slate-100 last:border-0">
              {columns.map((column) => (
                <td key={column.key} className="px-4 py-3 text-slate-800">
                  {column.render ? column.render(row) : String(row[column.key] ?? '')}
                </td>
              ))}
              {(onEdit || onDelete) && (
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-2">
                    {onEdit && (
                      <button
                        onClick={() => onEdit(row)}
                        aria-label="Edit"
                        className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Pencil size={16} />
                      </button>
                    )}
                    {onDelete && (
                      <button
                        onClick={() => onDelete(row)}
                        aria-label="Delete"
                        className="rounded p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

- [ ] **Step 3: Verify the build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/admin/components/AdminTable.tsx src/admin/components/EmptyState.tsx
git commit -m "Add reusable AdminTable and EmptyState components"
```

---

## Task 6: Dashboard overview page

**Files:**
- Create: `src/admin/pages/Dashboard.tsx`

**Interfaces:**
- Consumes: `useProjects`, `useExperiences`, `useSkills` (existing public API hooks — reused as-is, since the admin dashboard reads the same data the public site does), a new `useAdminMessages` hook (added in the next plan — for THIS task, use `useProjects`/`useExperiences`/`useSkills` counts only, plus a placeholder "—" for the messages count with a note that it's wired up once the Messages page's API hook exists in the next plan).
- Produces: `Dashboard` — a grid of stat cards (Projects count, Experience entries count, Skills count, Messages — placeholder for now). No dedicated test — purely presentational, counts come from already-tested hooks.

- [ ] **Step 1: Implement `src/admin/pages/Dashboard.tsx`**

```tsx
import { FolderKanban, Briefcase, Sparkles, Mail } from 'lucide-react';
import { useProjects } from '@/api/projects';
import { useExperiences } from '@/api/experiences';
import { useSkills } from '@/api/skills';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: typeof FolderKanban;
}

function StatCard({ label, value, icon: Icon }: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
          <Icon size={20} />
        </div>
        <div>
          <p className="text-2xl font-semibold text-slate-900">{value}</p>
          <p className="text-sm text-slate-500">{label}</p>
        </div>
      </div>
    </div>
  );
}

export function Dashboard() {
  const { data: projects = [] } = useProjects();
  const { data: experiences = [] } = useExperiences();
  const { data: skills = [] } = useSkills();

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-900">Dashboard</h1>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Projects" value={projects.length} icon={FolderKanban} />
        <StatCard label="Experience entries" value={experiences.length} icon={Briefcase} />
        <StatCard label="Skills" value={skills.length} icon={Sparkles} />
        {/* Messages count is wired up once the admin messages API hook exists (next plan). */}
        <StatCard label="Messages" value="—" icon={Mail} />
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify the build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/admin/pages/Dashboard.tsx
git commit -m "Add admin Dashboard overview page"
```

---

## Task 7: Wire admin routes into the app shell

**Files:**
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `AdminLogin` (Task 3), `AdminLayout` (Task 4), `Dashboard` (Task 6), `ProtectedRoute` (Task 2).
- Produces: `App`'s `<Routes>` gains `<Route path="/admin/login" element={<AdminLogin />} />` (public, no guard) and a protected nested route tree: `<Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}><Route index element={<Dashboard />} /></Route>` — the next plan's tasks each add one more nested `<Route>` here (e.g. `path="profile"`, `path="projects"`, etc.) as their CRUD pages are built.

- [ ] **Step 1: Read the current `src/App.tsx`** (it has evolved through both prior plans' fix waves — `ErrorBoundary`, `MotionConfig`, the `/projects/:slug` route, and a catch-all are all already there) and add the imports and routes:

```tsx
import { AdminLogin } from '@/admin/pages/AdminLogin';
import { AdminLayout } from '@/admin/AdminLayout';
import { Dashboard } from '@/admin/pages/Dashboard';
import { ProtectedRoute } from '@/admin/ProtectedRoute';
// ...inside <Routes>, before the catch-all:
<Route path="/admin/login" element={<AdminLogin />} />
<Route
  path="/admin"
  element={
    <ProtectedRoute>
      <AdminLayout />
    </ProtectedRoute>
  }
>
  <Route index element={<Dashboard />} />
</Route>
```

- [ ] **Step 2: Run tests to verify nothing broke**

Run: `npm test`
Expected: PASS.

- [ ] **Step 3: Verify the build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/App.tsx
git commit -m "Wire admin login/dashboard routes into the app shell"
```

---

## Task 8: Final verification and manual dev-server check

**Files:** None created — this task verifies Tasks 1-7 together.

**Interfaces:** None.

- [ ] **Step 1: Run full verification**

Run: `npm run typecheck && npm run lint && npm test && npm run build`
Expected: all pass with zero errors.

- [ ] **Step 2: Manual dev-server check**

Run: `npm run dev`. Confirm as best as possible (be honest about what can't be checked without a real backend running):
- `/admin/login` renders the login form without crashing.
- `/admin` (without being logged in) redirects to `/admin/login` — confirms `ProtectedRoute` genuinely gates the route.
- The public site's Navbar/Footer never link to `/admin/*` (should already be true — nothing in the public-sections or foundation plans ever added such a link; confirm by inspecting `NAV_ITEMS`/`Footer.tsx`, not by guessing).
- If a local backend (from the companion backend plan/branch) is reachable and seeded with the admin credentials from its `.env`, verify: logging in redirects to `/admin` and shows the Dashboard with real counts; logging out redirects back to `/admin/login`; visiting `/admin` again after logout re-redirects to login.

Stop the dev server after confirming.

- [ ] **Step 3: Update `README.md`** — update the "Status" section:

```markdown
## Status

Frontend foundation, all public portfolio sections, and the admin dashboard's foundation (authentication, protected routes, layout shell, dashboard overview) are complete. The admin CRUD management pages (Profile, Social Links, Experience, Projects, Skills, Education, Settings, Messages) are a follow-up plan.
```

- [ ] **Step 4: Commit**

```bash
git add README.md
git commit -m "Update README status after completing admin foundation"
```

---

## Definition of done

- [ ] `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` all pass with zero errors.
- [ ] `/admin` is unreachable without authentication (redirects to `/admin/login`); `/admin/login` is reachable without authentication.
- [ ] No admin route is linked from public navigation; `robots.txt` still disallows `/admin` (verify, don't just assume the prior plan's work survived).
- [ ] The admin UI is visually distinct from the public site (plain slate/blue Tailwind, not the public `--bg`/`--fg`/`--accent` tokens).
- [ ] `AdminTable` and `EmptyState` exist and are ready for the next plan's CRUD pages to consume.
