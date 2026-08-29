# Admin CRUD Management Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the 8 admin content-management pages (Profile, Social Links, Experience, Projects, Skills, Education, Settings, Messages) on top of the admin dashboard foundation, so every piece of public site content and site-wide theming becomes editable from `/admin/*` instead of only being seedable from the backend.

**Architecture:** Each resource gets create/update/delete mutation hooks added to its existing `src/api/*.ts` module (the public GET hooks already exist and are reused as-is for reads — mutations invalidate the same query key so the list refreshes immediately). Pages follow one of three shapes: a **list + dialog form** CRUD page (Social Links, Experience, Projects, Skills, Education) built on the existing `AdminTable`/`EmptyState` components plus new shared dialog/field primitives; a **singleton form** page (Profile, Settings) with no list/delete; and the **Messages** page (list + view/delete only, no create/edit). A small set of shared admin components (`AdminDialog`, `ConfirmDialog`, `AdminField`, `TagListInput`, `ImageUploadField`, `ImageGalleryField`) is built first so every page reuses the same accessible dialog, form-field, tag-input, and image-upload behavior instead of each page reinventing it.

**Tech Stack:** Same as the rest of the frontend — React 18, TypeScript strict mode, TanStack Query v5, React Router v6, Tailwind (plain slate/blue admin palette, no public design tokens, no framer-motion/GSAP in admin UI), Vitest + Testing Library.

**Spec:** docs/superpowers/specs/2026-08-26-portfolio-design.md (§4 data model, §5 admin-configurable theming, §7 auth/CRUD conventions)

## Global Constraints

- TypeScript strict mode, no `any` (project has `noUnusedLocals: true` and `noUncheckedIndexedAccess: true` — both bite on careless code).
- Admin routes are never linked from public nav and stay excluded from `robots.txt` — this plan does not touch either; verify at the end that nothing regressed.
- No fabricated content — every field an admin page renders must come from the real API response, never a hardcoded placeholder value.
- Auth relies entirely on the backend's httpOnly cookie (already wired by the admin-foundation plan) — no admin page in this plan touches auth directly.
- TDD only for real logic (pure helper functions, the `apiFetch` fix); presentational/layout code is verified via a manual dev-server pass, not unit tests — matches this project's existing bar ("no heavyweight test suite" per spec, focused tests only where a silent bug would actually hurt).
- Admin UI stays visually distinct from the public site: plain slate/blue Tailwind utility classes (matching `AdminLogin.tsx`/`AdminLayout.tsx`'s existing style), no `framer-motion`, no GSAP, never the public `--bg`/`--fg`/`--accent` custom properties or the public `Button`/`Modal` components (those are styled for the public site's dark/violet theme).
- No `react-hook-form` and no per-resource validation-schema library. This continues the hand-rolled `useState` + native HTML5 (`required`, `type="email"`, `type="url"`) + server-side zod pattern already proven in `AdminLogin.tsx` and the public `Contact.tsx`/`contactValidation.ts` — a deliberate YAGNI ruling carried forward from the admin-foundation plan, not an oversight. Client-side validation is intentionally thin; the backend's zod schemas are the source of truth, and `ApiError.message` is surfaced on failure.
- New page files go in `src/admin/pages/`; new shared components go in `src/admin/components/`. Existing `src/api/*.ts` resource files (`profile.ts`, `socialLinks.ts`, `experiences.ts`, `projects.ts`, `skills.ts`, `education.ts`, `settings.ts`) get extended with mutation functions/hooks — they are not duplicated into new files.
- Every list page renders the existing `EmptyState` component when its resource has zero rows (no blank screens, matching the spec's explicit requirement).
- Every list page's mutations invalidate the exact query key its resource's existing public `useX()` hook reads (`['profile']`, `['socialLinks']`, `['experiences']`, `['projects']`, `['skills']`, `['education']`, `['settings']`, `['messages']`), so a create/update/delete is reflected immediately without a page reload.

---

### Task 1: Fix `apiFetch` for file uploads, add the uploads API module and `ImageUploadField`

**Files:**
- Modify: `src/api/client.ts`
- Modify: `src/api/client.test.ts`
- Create: `src/api/uploads.ts`
- Create: `src/admin/components/ImageUploadField.tsx`

**Interfaces:**
- Consumes: `apiFetch`, `ApiError` (existing, `src/api/client.ts`).
- Produces: `apiFetch` now passes a `FormData` body through untouched instead of forcing `Content-Type: application/json` on it (every later task that uploads a file depends on this). `uploadImage(file: File): Promise<{ url: string }>` and `useUploadImage()` (`src/api/uploads.ts`) — POSTs to `/api/admin/uploads`. `ImageUploadField` (`src/admin/components/ImageUploadField.tsx`) — a single-image field with a text URL input, an "Upload image" file picker button, a preview thumbnail, and a "Remove" link; props `{ label: string; value: string | null; onChange: (url: string | null) => void }`.

- [ ] **Step 1: Read the current `src/api/client.ts`** and write a failing test first in `src/api/client.test.ts` for the new behavior (append to the existing test file, don't replace it):

```ts
it('does not set Content-Type for a FormData body, letting fetch set its own multipart boundary', async () => {
  const formData = new FormData();
  formData.append('file', new Blob(['x']), 'x.png');
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({ ok: true, status: 201, text: async () => JSON.stringify({ url: '/uploads/x.png' }) } as Response),
  );
  await apiFetch('/api/admin/uploads', { method: 'POST', body: formData });
  const [, init] = (fetch as unknown as { mock: { calls: unknown[][] } }).mock.calls[0] as [string, RequestInit];
  const headers = init.headers as Record<string, string>;
  expect(headers['Content-Type']).toBeUndefined();
});
```

Run: `npm test -- client.test` — expect this new test to FAIL (current code sets `Content-Type: application/json` unconditionally whenever `init?.body` is truthy).

- [ ] **Step 2: Fix `apiFetch`** in `src/api/client.ts` — change the Content-Type default guard from:

```ts
  if (init?.body && !('Content-Type' in headers)) {
    headers['Content-Type'] = 'application/json';
  }
```

to:

```ts
  if (init?.body && !(init.body instanceof FormData) && !('Content-Type' in headers)) {
    headers['Content-Type'] = 'application/json';
  }
```

- [ ] **Step 3: Run the test again** — Run: `npm test -- client.test` — expect PASS, and confirm no other test in that file broke.

- [ ] **Step 4: Create `src/api/uploads.ts`:**

```ts
import { useMutation } from '@tanstack/react-query';
import { apiFetch } from './client';

export function uploadImage(file: File): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append('file', file);
  return apiFetch<{ url: string }>('/api/admin/uploads', {
    method: 'POST',
    body: formData,
  });
}

export function useUploadImage() {
  return useMutation({ mutationFn: uploadImage });
}
```

- [ ] **Step 5: Create `src/admin/components/ImageUploadField.tsx`:**

```tsx
import { useRef, type ChangeEvent } from 'react';
import { useUploadImage } from '@/api/uploads';
import { ApiError } from '@/api/client';

interface ImageUploadFieldProps {
  label: string;
  value: string | null;
  onChange: (url: string | null) => void;
}

export function ImageUploadField({ label, value, onChange }: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const mutation = useUploadImage();

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    mutation.mutate(file, {
      onSuccess: (result) => onChange(result.url),
    });
    event.target.value = '';
  }

  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>
      <div className="flex items-center gap-4">
        {value && (
          <img src={value} alt="" className="h-16 w-16 rounded-lg border border-slate-200 object-cover" />
        )}
        <div className="flex-1 space-y-2">
          <input
            type="text"
            value={value ?? ''}
            onChange={(event) => onChange(event.target.value || null)}
            placeholder="https://… or upload a file"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={mutation.isPending}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              {mutation.isPending ? 'Uploading…' : 'Upload image'}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange(null)}
                className="text-xs font-medium text-slate-400 hover:text-red-600"
              >
                Remove
              </button>
            )}
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            className="sr-only"
          />
          {mutation.isError && (
            <p role="alert" className="text-xs text-red-600">
              {mutation.error instanceof ApiError ? mutation.error.message : 'Upload failed. Please try again.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 6: Run the full test suite** — Run: `npm test` — expect PASS.

- [ ] **Step 7: Typecheck** — Run: `npm run typecheck` — expect PASS.

- [ ] **Step 8: Commit**

```bash
git add src/api/client.ts src/api/client.test.ts src/api/uploads.ts src/admin/components/ImageUploadField.tsx
git commit -m "Fix apiFetch for FormData uploads; add uploads API and ImageUploadField"
```

---

### Task 2: Shared `AdminDialog`, `ConfirmDialog`, and `AdminField` primitives

**Files:**
- Create: `src/admin/components/AdminDialog.tsx`
- Create: `src/admin/components/ConfirmDialog.tsx`
- Create: `src/admin/components/AdminField.tsx`

**Interfaces:**
- Consumes: nothing new (React, `react-dom`'s `createPortal`, `lucide-react` icons already in the project's dependencies).
- Produces: `AdminDialog` — `{ open: boolean; onClose: () => void; titleId?: string; children: ReactNode }`, an accessible portal-based dialog (focus trap, Escape-to-close, backdrop click closes) styled for the admin's slate palette. `ConfirmDialog` — `{ open: boolean; title: string; message: string; confirmLabel?: string; isPending?: boolean; onConfirm: () => void; onCancel: () => void }`, built on `AdminDialog`, used by every CRUD page's delete flow. `AdminField` — `{ label: string; htmlFor: string; error?: string; children: ReactNode }` label+error wrapper, plus an exported `ADMIN_INPUT_CLASS` string constant every page's `<input>`/`<textarea>`/`<select>` reuses for consistent styling (mirrors the className already hand-written in `AdminLogin.tsx`).

- [ ] **Step 1: Create `src/admin/components/AdminDialog.tsx`** (accessibility logic adapted from the public `src/components/Modal.tsx`, restyled for the admin palette and with the `framer-motion` animation intentionally dropped — the admin UI is static/utilitarian per spec and has no other `framer-motion` usage anywhere under `src/admin/`):

```tsx
import { useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface AdminDialogProps {
  open: boolean;
  onClose: () => void;
  titleId?: string;
  children: ReactNode;
}

const FOCUSABLE_SELECTOR =
  'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function AdminDialog({ open, onClose, titleId, children }: AdminDialogProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      previouslyFocusedRef.current = document.activeElement as HTMLElement | null;
      panelRef.current?.focus();
    } else {
      previouslyFocusedRef.current?.focus();
      previouslyFocusedRef.current = null;
    }
  }, [open]);

  function handleKeyDownCapture(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Tab' || !panelRef.current) return;

    const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
      (el) => !el.hasAttribute('disabled'),
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) {
      event.preventDefault();
      panelRef.current.focus();
      return;
    }

    const activeElement = document.activeElement;

    if (event.shiftKey) {
      if (activeElement === first || activeElement === panelRef.current) {
        event.preventDefault();
        last.focus();
      }
    } else if (activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  if (!open) return null;

  return createPortal(
    <div
      data-testid="admin-dialog-backdrop"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        onKeyDownCapture={handleKeyDownCapture}
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl"
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}
```

- [ ] **Step 2: Create `src/admin/components/ConfirmDialog.tsx`:**

```tsx
import { AdminDialog } from './AdminDialog';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  isPending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  isPending = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <AdminDialog open={open} onClose={onCancel} titleId="confirm-dialog-title">
      <h2 id="confirm-dialog-title" className="text-lg font-semibold text-slate-900">
        {title}
      </h2>
      <p className="mt-2 text-sm text-slate-600">{message}</p>
      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isPending}
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
        >
          {isPending ? 'Deleting…' : confirmLabel}
        </button>
      </div>
    </AdminDialog>
  );
}
```

- [ ] **Step 3: Create `src/admin/components/AdminField.tsx`:**

```tsx
import type { ReactNode } from 'react';

interface AdminFieldProps {
  label: string;
  htmlFor: string;
  error?: string;
  children: ReactNode;
}

export function AdminField({ label, htmlFor, error, children }: AdminFieldProps) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
      {error && (
        <p role="alert" className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export const ADMIN_INPUT_CLASS =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500';
```

- [ ] **Step 4: Run the full test suite and typecheck** — Run: `npm test && npm run typecheck` — expect PASS (these are new presentational components with no logic branching worth a dedicated unit test — verified visually in Task 13's manual dev-server pass, per this plan's Global Constraints).

- [ ] **Step 5: Commit**

```bash
git add src/admin/components/AdminDialog.tsx src/admin/components/ConfirmDialog.tsx src/admin/components/AdminField.tsx
git commit -m "Add shared AdminDialog, ConfirmDialog, and AdminField primitives"
```

---

### Task 3: Shared `TagListInput` (technologies/highlights editor)

**Files:**
- Create: `src/admin/components/tagListUtils.ts`
- Create: `src/admin/components/tagListUtils.test.ts`
- Create: `src/admin/components/TagListInput.tsx`

**Interfaces:**
- Consumes: nothing new.
- Produces: `addTag(existing: string[], rawInput: string): string[]` and `removeTag(existing: string[], tagToRemove: string): string[]` (pure, tested). `TagListInput` — `{ label: string; value: string[]; onChange: (next: string[]) => void; placeholder?: string }`, a chip-style editor for `string[]` fields (Experience's `technologies`/`highlights`, Projects' `technologies`) — Enter or comma commits the current draft as a new tag, Backspace on an empty draft removes the last tag, each chip has its own remove button.

- [ ] **Step 1: Write the failing tests first** in `src/admin/components/tagListUtils.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { addTag, removeTag } from './tagListUtils';

describe('addTag', () => {
  it('adds a trimmed non-empty tag', () => {
    expect(addTag(['a'], '  b  ')).toEqual(['a', 'b']);
  });

  it('ignores empty/whitespace-only input', () => {
    expect(addTag(['a'], '   ')).toEqual(['a']);
  });

  it('ignores a duplicate tag', () => {
    expect(addTag(['a', 'b'], 'a')).toEqual(['a', 'b']);
  });
});

describe('removeTag', () => {
  it('removes the matching tag', () => {
    expect(removeTag(['a', 'b', 'c'], 'b')).toEqual(['a', 'c']);
  });

  it('is a no-op when the tag is not present', () => {
    expect(removeTag(['a', 'b'], 'z')).toEqual(['a', 'b']);
  });
});
```

Run: `npm test -- tagListUtils` — expect FAIL (`tagListUtils.ts` doesn't exist yet).

- [ ] **Step 2: Implement `src/admin/components/tagListUtils.ts`:**

```ts
export function addTag(existing: string[], rawInput: string): string[] {
  const trimmed = rawInput.trim();
  if (!trimmed) return existing;
  if (existing.includes(trimmed)) return existing;
  return [...existing, trimmed];
}

export function removeTag(existing: string[], tagToRemove: string): string[] {
  return existing.filter((tag) => tag !== tagToRemove);
}
```

- [ ] **Step 3: Run the tests again** — Run: `npm test -- tagListUtils` — expect PASS.

- [ ] **Step 4: Create `src/admin/components/TagListInput.tsx`:**

```tsx
import { useState, type KeyboardEvent } from 'react';
import { X } from 'lucide-react';
import { addTag, removeTag } from './tagListUtils';

interface TagListInputProps {
  label: string;
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
}

export function TagListInput({ label, value, onChange, placeholder }: TagListInputProps) {
  const [draft, setDraft] = useState('');

  function commitDraft() {
    const next = addTag(value, draft);
    if (next !== value) onChange(next);
    setDraft('');
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      commitDraft();
    } else if (event.key === 'Backspace' && draft === '' && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  }

  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>
      <div className="flex flex-wrap gap-2 rounded-lg border border-slate-300 p-2 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
        {value.map((tag) => (
          <span
            key={tag}
            className="flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700"
          >
            {tag}
            <button
              type="button"
              onClick={() => onChange(removeTag(value, tag))}
              aria-label={`Remove ${tag}`}
              className="text-slate-400 hover:text-slate-600"
            >
              <X size={14} />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={commitDraft}
          placeholder={value.length === 0 ? placeholder : undefined}
          className="min-w-[8rem] flex-1 border-none p-1 text-sm text-slate-900 outline-none"
        />
      </div>
      <p className="mt-1 text-xs text-slate-400">Press Enter or comma to add.</p>
    </div>
  );
}
```

- [ ] **Step 5: Run the full test suite and typecheck** — Run: `npm test && npm run typecheck` — expect PASS.

- [ ] **Step 6: Commit**

```bash
git add src/admin/components/tagListUtils.ts src/admin/components/tagListUtils.test.ts src/admin/components/TagListInput.tsx
git commit -m "Add shared TagListInput for technologies/highlights fields"
```

---

### Task 4: `ContactMessage` type and the admin messages API module

**Files:**
- Modify: `src/types/contactMessage.ts`
- Create: `src/api/messages.ts`
- Modify: `src/api/queries.test.ts`

**Interfaces:**
- Consumes: `apiFetch`, `asArray` (existing).
- Produces: `ContactMessage` type (`src/types/contactMessage.ts`, re-exported via `src/types/index.ts`'s existing `export * from './contactMessage'`) — `{ id: number; name: string; email: string; subject: string; message: string; isRead: boolean; createdAt: string }`, matching the backend's `contact_messages` table exactly (verified against `server/src/db/schema.ts` and `server/src/routes/contact.routes.ts`). `useMessages()`, `useMarkMessageRead()`, `useDeleteMessage()` (`src/api/messages.ts`) — consumed by Task 12's Messages page and the Dashboard.

- [ ] **Step 1: Add `ContactMessage` to `src/types/contactMessage.ts`** (append below the existing `ContactMessageInput`, don't remove it):

```ts
export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}
```

- [ ] **Step 2: Create `src/api/messages.ts`:**

```ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from './client';
import { asArray } from './utils';
import type { ContactMessage } from '@/types';

export function fetchMessages(): Promise<ContactMessage[]> {
  return apiFetch<unknown>('/api/admin/messages').then((d) => asArray<ContactMessage>(d));
}

export function markMessageRead(id: number): Promise<ContactMessage> {
  return apiFetch<ContactMessage>(`/api/admin/messages/${id}/read`, { method: 'PATCH' });
}

export function deleteMessage(id: number): Promise<void> {
  return apiFetch<void>(`/api/admin/messages/${id}`, { method: 'DELETE' });
}

export function useMessages() {
  return useQuery({ queryKey: ['messages'], queryFn: fetchMessages });
}

export function useMarkMessageRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markMessageRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['messages'] }),
  });
}

export function useDeleteMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteMessage,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['messages'] }),
  });
}
```

- [ ] **Step 3: Append tests to `src/api/queries.test.ts`** — read the current file first, then add this `describe` block right before the file's final closing `});`, following the file's existing `vi.spyOn(client, 'apiFetch')` convention exactly:

```ts
describe('messages API module', () => {
  afterEach(() => vi.restoreAllMocks());

  it('fetchMessages calls GET /api/admin/messages', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue([]);
    await fetchMessages();
    expect(spy).toHaveBeenCalledWith('/api/admin/messages');
  });

  it('markMessageRead PATCHes /api/admin/messages/:id/read', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue({});
    await markMessageRead(7);
    expect(spy).toHaveBeenCalledWith('/api/admin/messages/7/read', { method: 'PATCH' });
  });

  it('deleteMessage DELETEs /api/admin/messages/:id', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue(undefined);
    await deleteMessage(7);
    expect(spy).toHaveBeenCalledWith('/api/admin/messages/7', { method: 'DELETE' });
  });
});
```

Add a new top-of-file import line for these three functions: `import { fetchMessages, markMessageRead, deleteMessage } from './messages';`, placed alongside the file's other resource imports (`./profile`, `./experiences`, etc.).

- [ ] **Step 4: Run the full test suite and typecheck** — Run: `npm test && npm run typecheck` — expect PASS.

- [ ] **Step 5: Commit**

```bash
git add src/types/contactMessage.ts src/api/messages.ts src/api/queries.test.ts
git commit -m "Add ContactMessage type and admin messages API module"
```

---

### Task 5: Admin Profile page

**Files:**
- Modify: `src/api/profile.ts`
- Create: `src/admin/pages/Profile.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `useProfile()` (existing, `src/api/profile.ts`), `ImageUploadField` (Task 1), `AdminField`/`ADMIN_INPUT_CLASS` (Task 2), `ApiError` (existing).
- Produces: `useUpdateProfile()` mutation hook (`src/api/profile.ts`) — `PUT /api/admin/profile`, invalidates `['profile']`. `Profile` page component, wired into `App.tsx` at `/admin/profile`.

- [ ] **Step 1: Add the update mutation to `src/api/profile.ts`** (append below the existing `fetchProfile`/`useProfile`):

```ts
import { useMutation, useQueryClient } from '@tanstack/react-query';

export interface ProfileUpdateInput {
  name?: string;
  title?: string;
  intro?: string;
  aboutText?: string;
  profileImageUrl?: string | null;
  resumeUrl?: string | null;
}

export function updateProfile(input: ProfileUpdateInput): Promise<Profile> {
  return apiFetch<Profile>('/api/admin/profile', {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateProfile,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profile'] }),
  });
}
```

(Merge the new `useMutation, useQueryClient` names into the file's existing `@tanstack/react-query` import rather than adding a second import line.)

- [ ] **Step 2: Create `src/admin/pages/Profile.tsx`:**

```tsx
import { useEffect, useState, type FormEvent } from 'react';
import { useProfile, useUpdateProfile } from '@/api/profile';
import { ImageUploadField } from '@/admin/components/ImageUploadField';
import { ADMIN_INPUT_CLASS } from '@/admin/components/AdminField';
import { ApiError } from '@/api/client';

interface FormState {
  name: string;
  title: string;
  intro: string;
  aboutText: string;
  profileImageUrl: string | null;
  resumeUrl: string | null;
}

export function Profile() {
  const { data: profile, isLoading } = useProfile();
  const mutation = useUpdateProfile();
  const [form, setForm] = useState<FormState | null>(null);

  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name,
        title: profile.title,
        intro: profile.intro,
        aboutText: profile.aboutText,
        profileImageUrl: profile.profileImageUrl,
        resumeUrl: profile.resumeUrl,
      });
    }
  }, [profile]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!form) return;
    mutation.mutate(form);
  }

  if (isLoading || !form) {
    return <p className="text-sm text-slate-500">Loading…</p>;
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-900">Profile</h1>
      <form onSubmit={handleSubmit} className="mt-6 max-w-2xl space-y-5">
        <div>
          <label htmlFor="profile-name" className="mb-1.5 block text-sm font-medium text-slate-700">
            Name
          </label>
          <input
            id="profile-name"
            required
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            className={ADMIN_INPUT_CLASS}
          />
        </div>
        <div>
          <label htmlFor="profile-title" className="mb-1.5 block text-sm font-medium text-slate-700">
            Title
          </label>
          <input
            id="profile-title"
            required
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            className={ADMIN_INPUT_CLASS}
          />
        </div>
        <div>
          <label htmlFor="profile-intro" className="mb-1.5 block text-sm font-medium text-slate-700">
            Intro
          </label>
          <textarea
            id="profile-intro"
            required
            rows={3}
            value={form.intro}
            onChange={(event) => setForm({ ...form, intro: event.target.value })}
            className={ADMIN_INPUT_CLASS}
          />
        </div>
        <div>
          <label htmlFor="profile-about" className="mb-1.5 block text-sm font-medium text-slate-700">
            About text
          </label>
          <textarea
            id="profile-about"
            required
            rows={5}
            value={form.aboutText}
            onChange={(event) => setForm({ ...form, aboutText: event.target.value })}
            className={ADMIN_INPUT_CLASS}
          />
        </div>
        <ImageUploadField
          label="Profile image"
          value={form.profileImageUrl}
          onChange={(url) => setForm({ ...form, profileImageUrl: url })}
        />
        <div>
          <label htmlFor="profile-resume" className="mb-1.5 block text-sm font-medium text-slate-700">
            Resume URL
          </label>
          <input
            id="profile-resume"
            type="url"
            value={form.resumeUrl ?? ''}
            onChange={(event) => setForm({ ...form, resumeUrl: event.target.value || null })}
            placeholder="https://…"
            className={ADMIN_INPUT_CLASS}
          />
          <p className="mt-1 text-xs text-slate-400">
            Paste a link to your hosted resume PDF — direct PDF upload isn't supported yet.
          </p>
        </div>
        <button
          type="submit"
          disabled={mutation.isPending}
          className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
        >
          {mutation.isPending ? 'Saving…' : 'Save changes'}
        </button>
        {mutation.isSuccess && (
          <p role="status" className="text-sm text-green-600">
            Saved.
          </p>
        )}
        {mutation.isError && (
          <p role="alert" className="text-sm text-red-600">
            {mutation.error instanceof ApiError ? mutation.error.message : 'Failed to save. Please try again.'}
          </p>
        )}
      </form>
    </div>
  );
}
```

- [ ] **Step 3: Wire the route into `src/App.tsx`** — read the current file first (it now has the `/admin` route tree from the admin-foundation plan's fix wave, with `EmptyState` imported and a `path="*"` catch-all inside `/admin`). Add the import and the new nested route right before that catch-all:

```tsx
import { Profile } from '@/admin/pages/Profile';
// ...inside the /admin route tree, before <Route path="*" element={<EmptyState .../>} />:
<Route path="profile" element={<Profile />} />
```

- [ ] **Step 4: Run the full test suite, typecheck, and build** — Run: `npm test && npm run typecheck && npm run build` — expect PASS.

- [ ] **Step 5: Commit**

```bash
git add src/api/profile.ts src/admin/pages/Profile.tsx src/App.tsx
git commit -m "Add admin Profile page"
```

---

### Task 6: Admin Social Links page

**Files:**
- Modify: `src/api/socialLinks.ts`
- Create: `src/admin/pages/SocialLinks.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `useSocialLinks()` (existing), `AdminTable`, `EmptyState` (existing, admin-foundation plan), `AdminDialog`, `ConfirmDialog`, `AdminField`/`ADMIN_INPUT_CLASS` (Task 2), `ApiError`.
- Produces: `useCreateSocialLink()`, `useUpdateSocialLink()`, `useDeleteSocialLink()` (`src/api/socialLinks.ts`), all invalidating `['socialLinks']`. `SocialLinks` page, wired at `/admin/social-links`.

- [ ] **Step 1: Add mutations to `src/api/socialLinks.ts`** (append below the existing code, merge `useMutation, useQueryClient` into the existing `@tanstack/react-query` import):

```ts
export interface SocialLinkInput {
  platform: string;
  url: string;
  sortOrder?: number;
}

export function createSocialLink(input: SocialLinkInput): Promise<SocialLink> {
  return apiFetch<SocialLink>('/api/admin/social-links', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateSocialLink(id: number, input: Partial<SocialLinkInput>): Promise<SocialLink> {
  return apiFetch<SocialLink>(`/api/admin/social-links/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function deleteSocialLink(id: number): Promise<void> {
  return apiFetch<void>(`/api/admin/social-links/${id}`, { method: 'DELETE' });
}

export function useCreateSocialLink() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSocialLink,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['socialLinks'] }),
  });
}

export function useUpdateSocialLink() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: Partial<SocialLinkInput> }) => updateSocialLink(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['socialLinks'] }),
  });
}

export function useDeleteSocialLink() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteSocialLink,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['socialLinks'] }),
  });
}
```

- [ ] **Step 2: Create `src/admin/pages/SocialLinks.tsx`:**

```tsx
import { useState, type FormEvent } from 'react';
import { useSocialLinks, useCreateSocialLink, useUpdateSocialLink, useDeleteSocialLink } from '@/api/socialLinks';
import { AdminTable } from '@/admin/components/AdminTable';
import { AdminDialog } from '@/admin/components/AdminDialog';
import { ConfirmDialog } from '@/admin/components/ConfirmDialog';
import { ADMIN_INPUT_CLASS } from '@/admin/components/AdminField';
import { ApiError } from '@/api/client';
import type { SocialLink } from '@/types';

interface FormState {
  platform: string;
  url: string;
  sortOrder: number;
}

const EMPTY_FORM: FormState = { platform: '', url: '', sortOrder: 0 };

export function SocialLinks() {
  const { data: links = [], isLoading } = useSocialLinks();
  const createMutation = useCreateSocialLink();
  const updateMutation = useUpdateSocialLink();
  const deleteMutation = useDeleteSocialLink();

  const [editing, setEditing] = useState<SocialLink | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<SocialLink | null>(null);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(link: SocialLink) {
    setEditing(link);
    setForm({ platform: link.platform, url: link.url, sortOrder: link.sortOrder });
    setDialogOpen(true);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (editing) {
      updateMutation.mutate({ id: editing.id, input: form }, { onSuccess: () => setDialogOpen(false) });
    } else {
      createMutation.mutate(form, { onSuccess: () => setDialogOpen(false) });
    }
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) });
  }

  const mutation = editing ? updateMutation : createMutation;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">Social Links</h1>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Add
        </button>
      </div>

      <div className="mt-6">
        <AdminTable<SocialLink>
          columns={[
            { key: 'platform', header: 'Platform' },
            { key: 'url', header: 'URL' },
            { key: 'sortOrder', header: 'Order' },
          ]}
          rows={links}
          getRowId={(row) => row.id}
          onEdit={openEdit}
          onDelete={setDeleteTarget}
          isLoading={isLoading}
          emptyMessage="No social links yet — add your first one."
        />
      </div>

      <AdminDialog open={dialogOpen} onClose={() => setDialogOpen(false)} titleId="social-link-dialog-title">
        <h2 id="social-link-dialog-title" className="text-lg font-semibold text-slate-900">
          {editing ? 'Edit social link' : 'Add social link'}
        </h2>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="link-platform" className="mb-1.5 block text-sm font-medium text-slate-700">
              Platform
            </label>
            <input
              id="link-platform"
              required
              list="social-platform-options"
              value={form.platform}
              onChange={(event) => setForm({ ...form, platform: event.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
            <datalist id="social-platform-options">
              <option value="github" />
              <option value="linkedin" />
              <option value="email" />
              <option value="twitter" />
              <option value="portfolio" />
            </datalist>
          </div>
          <div>
            <label htmlFor="link-url" className="mb-1.5 block text-sm font-medium text-slate-700">
              URL
            </label>
            <input
              id="link-url"
              type="text"
              required
              value={form.url}
              onChange={(event) => setForm({ ...form, url: event.target.value })}
              placeholder="https://… or mailto:…"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="link-order" className="mb-1.5 block text-sm font-medium text-slate-700">
              Sort order
            </label>
            <input
              id="link-order"
              type="number"
              value={form.sortOrder}
              onChange={(event) => setForm({ ...form, sortOrder: Number(event.target.value) })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setDialogOpen(false)}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {mutation.isPending ? 'Saving…' : 'Save'}
            </button>
          </div>
          {mutation.isError && (
            <p role="alert" className="text-sm text-red-600">
              {mutation.error instanceof ApiError ? mutation.error.message : 'Failed to save. Please try again.'}
            </p>
          )}
        </form>
      </AdminDialog>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete social link"
        message={`Delete the "${deleteTarget?.platform ?? ''}" link? This can't be undone.`}
        isPending={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
```

Note the field named `url` uses `type="text"` (not `type="email"`/`type="url"`) because it must accept `mailto:` values, which the browser's `type="url"` validator can reject depending on browser — the backend's `z.string().url()` is the real validation authority here.

- [ ] **Step 3: Wire the route into `src/App.tsx`** — add the import and `<Route path="social-links" element={<SocialLinks />} />` before the `/admin` catch-all, same pattern as Task 5.

- [ ] **Step 4: Run the full test suite, typecheck, and build** — Run: `npm test && npm run typecheck && npm run build` — expect PASS.

- [ ] **Step 5: Commit**

```bash
git add src/api/socialLinks.ts src/admin/pages/SocialLinks.tsx src/App.tsx
git commit -m "Add admin Social Links CRUD page"
```

---

### Task 7: Admin Experience page

**Files:**
- Modify: `src/api/experiences.ts`
- Create: `src/admin/pages/Experience.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `useExperiences()` (existing), `AdminTable`, `AdminDialog`, `ConfirmDialog`, `AdminField`/`ADMIN_INPUT_CLASS`, `TagListInput` (Task 3), `ApiError`.
- Produces: `useCreateExperience()`, `useUpdateExperience()`, `useDeleteExperience()` (`src/api/experiences.ts`), invalidating `['experiences']`. `Experience` page, wired at `/admin/experience`.

- [ ] **Step 1: Add mutations to `src/api/experiences.ts`** (append, merge the `@tanstack/react-query` import):

```ts
export interface ExperienceInput {
  company: string;
  position: string;
  location?: string;
  startDate: string;
  endDate: string | null;
  description: string;
  technologies?: string[];
  highlights?: string[];
  sortOrder?: number;
}

export function createExperience(input: ExperienceInput): Promise<Experience> {
  return apiFetch<Experience>('/api/admin/experiences', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateExperience(id: number, input: Partial<ExperienceInput>): Promise<Experience> {
  return apiFetch<Experience>(`/api/admin/experiences/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function deleteExperience(id: number): Promise<void> {
  return apiFetch<void>(`/api/admin/experiences/${id}`, { method: 'DELETE' });
}

export function useCreateExperience() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createExperience,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['experiences'] }),
  });
}

export function useUpdateExperience() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: Partial<ExperienceInput> }) => updateExperience(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['experiences'] }),
  });
}

export function useDeleteExperience() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteExperience,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['experiences'] }),
  });
}
```

- [ ] **Step 2: Create `src/admin/pages/Experience.tsx`:**

```tsx
import { useState, type FormEvent } from 'react';
import { useExperiences, useCreateExperience, useUpdateExperience, useDeleteExperience } from '@/api/experiences';
import { AdminTable } from '@/admin/components/AdminTable';
import { AdminDialog } from '@/admin/components/AdminDialog';
import { ConfirmDialog } from '@/admin/components/ConfirmDialog';
import { TagListInput } from '@/admin/components/TagListInput';
import { ADMIN_INPUT_CLASS } from '@/admin/components/AdminField';
import { ApiError } from '@/api/client';
import type { Experience as ExperienceRow } from '@/types';

interface FormState {
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  description: string;
  technologies: string[];
  highlights: string[];
  sortOrder: number;
}

const EMPTY_FORM: FormState = {
  company: '',
  position: '',
  location: '',
  startDate: '',
  endDate: '',
  isCurrent: false,
  description: '',
  technologies: [],
  highlights: [],
  sortOrder: 0,
};

export function Experience() {
  const { data: experiences = [], isLoading } = useExperiences();
  const createMutation = useCreateExperience();
  const updateMutation = useUpdateExperience();
  const deleteMutation = useDeleteExperience();

  const [editing, setEditing] = useState<ExperienceRow | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<ExperienceRow | null>(null);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(row: ExperienceRow) {
    setEditing(row);
    setForm({
      company: row.company,
      position: row.position,
      location: row.location,
      startDate: row.startDate,
      endDate: row.endDate ?? '',
      isCurrent: row.endDate === null,
      description: row.description,
      technologies: row.technologies,
      highlights: row.highlights,
      sortOrder: row.sortOrder,
    });
    setDialogOpen(true);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const input = {
      company: form.company,
      position: form.position,
      location: form.location,
      startDate: form.startDate,
      endDate: form.isCurrent ? null : form.endDate,
      description: form.description,
      technologies: form.technologies,
      highlights: form.highlights,
      sortOrder: form.sortOrder,
    };
    if (editing) {
      updateMutation.mutate({ id: editing.id, input }, { onSuccess: () => setDialogOpen(false) });
    } else {
      createMutation.mutate(input, { onSuccess: () => setDialogOpen(false) });
    }
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) });
  }

  const mutation = editing ? updateMutation : createMutation;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">Experience</h1>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Add
        </button>
      </div>

      <div className="mt-6">
        <AdminTable<ExperienceRow>
          columns={[
            { key: 'company', header: 'Company' },
            { key: 'position', header: 'Position' },
            { key: 'startDate', header: 'Start' },
            { key: 'endDate', header: 'End', render: (row) => row.endDate ?? 'Present' },
          ]}
          rows={experiences}
          getRowId={(row) => row.id}
          onEdit={openEdit}
          onDelete={setDeleteTarget}
          isLoading={isLoading}
          emptyMessage="No experience entries yet — add your first one."
        />
      </div>

      <AdminDialog open={dialogOpen} onClose={() => setDialogOpen(false)} titleId="experience-dialog-title">
        <h2 id="experience-dialog-title" className="text-lg font-semibold text-slate-900">
          {editing ? 'Edit experience' : 'Add experience'}
        </h2>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="exp-company" className="mb-1.5 block text-sm font-medium text-slate-700">
              Company
            </label>
            <input
              id="exp-company"
              required
              value={form.company}
              onChange={(event) => setForm({ ...form, company: event.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="exp-position" className="mb-1.5 block text-sm font-medium text-slate-700">
              Position
            </label>
            <input
              id="exp-position"
              required
              value={form.position}
              onChange={(event) => setForm({ ...form, position: event.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="exp-location" className="mb-1.5 block text-sm font-medium text-slate-700">
              Location
            </label>
            <input
              id="exp-location"
              value={form.location}
              onChange={(event) => setForm({ ...form, location: event.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="exp-start" className="mb-1.5 block text-sm font-medium text-slate-700">
                Start date
              </label>
              <input
                id="exp-start"
                required
                placeholder="YYYY-MM"
                value={form.startDate}
                onChange={(event) => setForm({ ...form, startDate: event.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="exp-end" className="mb-1.5 block text-sm font-medium text-slate-700">
                End date
              </label>
              <input
                id="exp-end"
                placeholder="YYYY-MM"
                disabled={form.isCurrent}
                value={form.endDate}
                onChange={(event) => setForm({ ...form, endDate: event.target.value })}
                className={`${ADMIN_INPUT_CLASS} disabled:bg-slate-100 disabled:text-slate-400`}
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.isCurrent}
              onChange={(event) => setForm({ ...form, isCurrent: event.target.checked })}
              className="rounded border-slate-300"
            />
            Currently working here
          </label>
          <div>
            <label htmlFor="exp-description" className="mb-1.5 block text-sm font-medium text-slate-700">
              Description
            </label>
            <textarea
              id="exp-description"
              required
              rows={3}
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <TagListInput
            label="Technologies"
            value={form.technologies}
            onChange={(technologies) => setForm({ ...form, technologies })}
            placeholder="Add a technology…"
          />
          <TagListInput
            label="Highlights"
            value={form.highlights}
            onChange={(highlights) => setForm({ ...form, highlights })}
            placeholder="Add a highlight…"
          />
          <div>
            <label htmlFor="exp-order" className="mb-1.5 block text-sm font-medium text-slate-700">
              Sort order
            </label>
            <input
              id="exp-order"
              type="number"
              value={form.sortOrder}
              onChange={(event) => setForm({ ...form, sortOrder: Number(event.target.value) })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setDialogOpen(false)}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {mutation.isPending ? 'Saving…' : 'Save'}
            </button>
          </div>
          {mutation.isError && (
            <p role="alert" className="text-sm text-red-600">
              {mutation.error instanceof ApiError ? mutation.error.message : 'Failed to save. Please try again.'}
            </p>
          )}
        </form>
      </AdminDialog>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete experience"
        message={`Delete "${deleteTarget?.position ?? ''} at ${deleteTarget?.company ?? ''}"? This can't be undone.`}
        isPending={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
```

- [ ] **Step 3: Wire the route into `src/App.tsx`** — add the import (note the local name `Experience` collides with nothing else currently imported, but double-check against the existing imports before adding) and `<Route path="experience" element={<Experience />} />` before the `/admin` catch-all.

- [ ] **Step 4: Run the full test suite, typecheck, and build** — Run: `npm test && npm run typecheck && npm run build` — expect PASS.

- [ ] **Step 5: Commit**

```bash
git add src/api/experiences.ts src/admin/pages/Experience.tsx src/App.tsx
git commit -m "Add admin Experience CRUD page"
```

---

### Task 8: Admin Projects page

**Files:**
- Modify: `src/api/projects.ts`
- Create: `src/admin/components/ImageGalleryField.tsx`
- Create: `src/admin/pages/Projects.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `useProjects()` (existing), `AdminTable`, `AdminDialog`, `ConfirmDialog`, `AdminField`/`ADMIN_INPUT_CLASS`, `TagListInput`, `useUploadImage` (Task 1/3), `ApiError`.
- Produces: `ImageGalleryField` — `{ label: string; value: string[]; onChange: (next: string[]) => void }`, a multi-image uploader/gallery (used only here — Profile/Settings use the single-image `ImageUploadField` instead). `useCreateProject()`, `useUpdateProject()`, `useDeleteProject()` (`src/api/projects.ts`), invalidating `['projects']`. `Projects` page, wired at `/admin/projects`.

- [ ] **Step 1: Add mutations to `src/api/projects.ts`** (append, merge the `@tanstack/react-query` import):

```ts
export interface ProjectInput {
  name: string;
  description: string;
  detailedDescription: string;
  technologies?: string[];
  category: string;
  images?: string[];
  githubUrl?: string | null;
  liveUrl?: string | null;
  featured?: boolean;
  sortOrder?: number;
}

export function createProject(input: ProjectInput): Promise<Project> {
  return apiFetch<Project>('/api/admin/projects', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateProject(id: number, input: Partial<ProjectInput>): Promise<Project> {
  return apiFetch<Project>(`/api/admin/projects/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function deleteProject(id: number): Promise<void> {
  return apiFetch<void>(`/api/admin/projects/${id}`, { method: 'DELETE' });
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createProject,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: Partial<ProjectInput> }) => updateProject(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteProject,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
  });
}
```

Note: the backend derives `slug` from `name` server-side on every create/update (see `server/src/routes/projects.routes.ts`) — the admin never sends or edits `slug` directly.

- [ ] **Step 2: Create `src/admin/components/ImageGalleryField.tsx`:**

```tsx
import { useRef, type ChangeEvent } from 'react';
import { X } from 'lucide-react';
import { useUploadImage } from '@/api/uploads';
import { ApiError } from '@/api/client';

interface ImageGalleryFieldProps {
  label: string;
  value: string[];
  onChange: (next: string[]) => void;
}

export function ImageGalleryField({ label, value, onChange }: ImageGalleryFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const mutation = useUploadImage();

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    mutation.mutate(file, {
      onSuccess: (result) => onChange([...value, result.url]),
    });
    event.target.value = '';
  }

  function removeImage(url: string) {
    onChange(value.filter((existing) => existing !== url));
  }

  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>
      <div className="flex flex-wrap gap-3">
        {value.map((url) => (
          <div key={url} className="relative">
            <img src={url} alt="" className="h-20 w-20 rounded-lg border border-slate-200 object-cover" />
            <button
              type="button"
              onClick={() => removeImage(url)}
              aria-label="Remove image"
              className="absolute -right-2 -top-2 rounded-full bg-slate-900 p-1 text-white hover:bg-red-600"
            >
              <X size={12} />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={mutation.isPending}
          className="flex h-20 w-20 items-center justify-center rounded-lg border border-dashed border-slate-300 text-xs font-medium text-slate-500 hover:bg-slate-50 disabled:opacity-50"
        >
          {mutation.isPending ? '…' : '+ Add'}
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleFileChange}
        className="sr-only"
      />
      {mutation.isError && (
        <p role="alert" className="mt-1 text-xs text-red-600">
          {mutation.error instanceof ApiError ? mutation.error.message : 'Upload failed. Please try again.'}
        </p>
      )}
    </div>
  );
}
```

- [ ] **Step 3: Create `src/admin/pages/Projects.tsx`:**

```tsx
import { useState, type FormEvent } from 'react';
import { useProjects, useCreateProject, useUpdateProject, useDeleteProject } from '@/api/projects';
import { AdminTable } from '@/admin/components/AdminTable';
import { AdminDialog } from '@/admin/components/AdminDialog';
import { ConfirmDialog } from '@/admin/components/ConfirmDialog';
import { TagListInput } from '@/admin/components/TagListInput';
import { ImageGalleryField } from '@/admin/components/ImageGalleryField';
import { ADMIN_INPUT_CLASS } from '@/admin/components/AdminField';
import { ApiError } from '@/api/client';
import type { Project } from '@/types';

interface FormState {
  name: string;
  description: string;
  detailedDescription: string;
  technologies: string[];
  category: string;
  images: string[];
  githubUrl: string;
  liveUrl: string;
  featured: boolean;
  sortOrder: number;
}

const EMPTY_FORM: FormState = {
  name: '',
  description: '',
  detailedDescription: '',
  technologies: [],
  category: '',
  images: [],
  githubUrl: '',
  liveUrl: '',
  featured: false,
  sortOrder: 0,
};

export function Projects() {
  const { data: projects = [], isLoading } = useProjects();
  const createMutation = useCreateProject();
  const updateMutation = useUpdateProject();
  const deleteMutation = useDeleteProject();

  const [editing, setEditing] = useState<Project | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(row: Project) {
    setEditing(row);
    setForm({
      name: row.name,
      description: row.description,
      detailedDescription: row.detailedDescription,
      technologies: row.technologies,
      category: row.category,
      images: row.images,
      githubUrl: row.githubUrl ?? '',
      liveUrl: row.liveUrl ?? '',
      featured: row.featured,
      sortOrder: row.sortOrder,
    });
    setDialogOpen(true);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const input = {
      name: form.name,
      description: form.description,
      detailedDescription: form.detailedDescription,
      technologies: form.technologies,
      category: form.category,
      images: form.images,
      githubUrl: form.githubUrl || null,
      liveUrl: form.liveUrl || null,
      featured: form.featured,
      sortOrder: form.sortOrder,
    };
    if (editing) {
      updateMutation.mutate({ id: editing.id, input }, { onSuccess: () => setDialogOpen(false) });
    } else {
      createMutation.mutate(input, { onSuccess: () => setDialogOpen(false) });
    }
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) });
  }

  const mutation = editing ? updateMutation : createMutation;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">Projects</h1>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Add
        </button>
      </div>

      <div className="mt-6">
        <AdminTable<Project>
          columns={[
            { key: 'name', header: 'Name' },
            { key: 'category', header: 'Category' },
            { key: 'featured', header: 'Featured', render: (row) => (row.featured ? 'Yes' : 'No') },
          ]}
          rows={projects}
          getRowId={(row) => row.id}
          onEdit={openEdit}
          onDelete={setDeleteTarget}
          isLoading={isLoading}
          emptyMessage="No projects yet — add your first one."
        />
      </div>

      <AdminDialog open={dialogOpen} onClose={() => setDialogOpen(false)} titleId="project-dialog-title">
        <h2 id="project-dialog-title" className="text-lg font-semibold text-slate-900">
          {editing ? 'Edit project' : 'Add project'}
        </h2>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="proj-name" className="mb-1.5 block text-sm font-medium text-slate-700">
              Name
            </label>
            <input
              id="proj-name"
              required
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
            {editing && <p className="mt-1 text-xs text-slate-400">Slug: {editing.slug} (auto-generated from name)</p>}
          </div>
          <div>
            <label htmlFor="proj-description" className="mb-1.5 block text-sm font-medium text-slate-700">
              Short description
            </label>
            <textarea
              id="proj-description"
              required
              rows={2}
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="proj-detailed" className="mb-1.5 block text-sm font-medium text-slate-700">
              Detailed description
            </label>
            <textarea
              id="proj-detailed"
              required
              rows={4}
              value={form.detailedDescription}
              onChange={(event) => setForm({ ...form, detailedDescription: event.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <TagListInput
            label="Technologies"
            value={form.technologies}
            onChange={(technologies) => setForm({ ...form, technologies })}
            placeholder="Add a technology…"
          />
          <div>
            <label htmlFor="proj-category" className="mb-1.5 block text-sm font-medium text-slate-700">
              Category
            </label>
            <input
              id="proj-category"
              required
              list="project-category-options"
              value={form.category}
              onChange={(event) => setForm({ ...form, category: event.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
            <datalist id="project-category-options">
              <option value="Healthcare" />
              <option value="Generative AI" />
              <option value="Web" />
            </datalist>
          </div>
          <ImageGalleryField
            label="Images"
            value={form.images}
            onChange={(images) => setForm({ ...form, images })}
          />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="proj-github" className="mb-1.5 block text-sm font-medium text-slate-700">
                GitHub URL
              </label>
              <input
                id="proj-github"
                type="url"
                value={form.githubUrl}
                onChange={(event) => setForm({ ...form, githubUrl: event.target.value })}
                placeholder="https://…"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="proj-live" className="mb-1.5 block text-sm font-medium text-slate-700">
                Live URL
              </label>
              <input
                id="proj-live"
                type="url"
                value={form.liveUrl}
                onChange={(event) => setForm({ ...form, liveUrl: event.target.value })}
                placeholder="https://…"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(event) => setForm({ ...form, featured: event.target.checked })}
              className="rounded border-slate-300"
            />
            Featured
          </label>
          <div>
            <label htmlFor="proj-order" className="mb-1.5 block text-sm font-medium text-slate-700">
              Sort order
            </label>
            <input
              id="proj-order"
              type="number"
              value={form.sortOrder}
              onChange={(event) => setForm({ ...form, sortOrder: Number(event.target.value) })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setDialogOpen(false)}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {mutation.isPending ? 'Saving…' : 'Save'}
            </button>
          </div>
          {mutation.isError && (
            <p role="alert" className="text-sm text-red-600">
              {mutation.error instanceof ApiError ? mutation.error.message : 'Failed to save. Please try again.'}
            </p>
          )}
        </form>
      </AdminDialog>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete project"
        message={`Delete "${deleteTarget?.name ?? ''}"? This can't be undone.`}
        isPending={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
```

- [ ] **Step 4: Wire the route into `src/App.tsx`** — add the import and `<Route path="projects" element={<Projects />} />` before the `/admin` catch-all. (This name does not collide with the public `src/pages/ProjectDetail.tsx` import already in the file.)

- [ ] **Step 5: Run the full test suite, typecheck, and build** — Run: `npm test && npm run typecheck && npm run build` — expect PASS.

- [ ] **Step 6: Commit**

```bash
git add src/api/projects.ts src/admin/components/ImageGalleryField.tsx src/admin/pages/Projects.tsx src/App.tsx
git commit -m "Add admin Projects CRUD page"
```

---

### Task 9: Admin Skills page

**Files:**
- Modify: `src/api/skills.ts`
- Create: `src/admin/pages/Skills.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `useSkills()` (existing), `AdminTable`, `AdminDialog`, `ConfirmDialog`, `AdminField`/`ADMIN_INPUT_CLASS`, `ApiError`.
- Produces: `useCreateSkill()`, `useUpdateSkill()`, `useDeleteSkill()` (`src/api/skills.ts`), invalidating `['skills']`. `Skills` page, wired at `/admin/skills`.

- [ ] **Step 1: Add mutations to `src/api/skills.ts`** (append, merge the `@tanstack/react-query` import):

```ts
export interface SkillInput {
  name: string;
  category: string;
  level: SkillLevel;
  icon: string;
  sortOrder?: number;
}

export function createSkill(input: SkillInput): Promise<Skill> {
  return apiFetch<Skill>('/api/admin/skills', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateSkill(id: number, input: Partial<SkillInput>): Promise<Skill> {
  return apiFetch<Skill>(`/api/admin/skills/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function deleteSkill(id: number): Promise<void> {
  return apiFetch<void>(`/api/admin/skills/${id}`, { method: 'DELETE' });
}

export function useCreateSkill() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSkill,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['skills'] }),
  });
}

export function useUpdateSkill() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: Partial<SkillInput> }) => updateSkill(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['skills'] }),
  });
}

export function useDeleteSkill() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteSkill,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['skills'] }),
  });
}
```

`SkillInput`'s `level: SkillLevel` needs `SkillLevel` imported from `@/types` alongside the existing `Skill` import at the top of the file.

- [ ] **Step 2: Create `src/admin/pages/Skills.tsx`** — the `icon` select is deliberately limited to the 4 keys `src/components/SkillTag.tsx`'s `ICON_MAP` actually renders distinctly (`code`/`server`/`database`/`wrench`); any other value silently falls back to a generic sparkle icon on the public site, so the admin form only offers icons that render as intended:

```tsx
import { useState, type FormEvent } from 'react';
import { useSkills, useCreateSkill, useUpdateSkill, useDeleteSkill } from '@/api/skills';
import { AdminTable } from '@/admin/components/AdminTable';
import { AdminDialog } from '@/admin/components/AdminDialog';
import { ConfirmDialog } from '@/admin/components/ConfirmDialog';
import { ADMIN_INPUT_CLASS } from '@/admin/components/AdminField';
import { ApiError } from '@/api/client';
import type { Skill, SkillLevel } from '@/types';

interface FormState {
  name: string;
  category: string;
  level: SkillLevel;
  icon: string;
  sortOrder: number;
}

const EMPTY_FORM: FormState = { name: '', category: '', level: 'proficient', icon: 'code', sortOrder: 0 };

const ICON_OPTIONS = ['code', 'server', 'database', 'wrench'] as const;
const LEVEL_OPTIONS: SkillLevel[] = ['familiar', 'proficient', 'advanced'];

export function Skills() {
  const { data: skills = [], isLoading } = useSkills();
  const createMutation = useCreateSkill();
  const updateMutation = useUpdateSkill();
  const deleteMutation = useDeleteSkill();

  const [editing, setEditing] = useState<Skill | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<Skill | null>(null);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(row: Skill) {
    setEditing(row);
    setForm({ name: row.name, category: row.category, level: row.level, icon: row.icon, sortOrder: row.sortOrder });
    setDialogOpen(true);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (editing) {
      updateMutation.mutate({ id: editing.id, input: form }, { onSuccess: () => setDialogOpen(false) });
    } else {
      createMutation.mutate(form, { onSuccess: () => setDialogOpen(false) });
    }
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) });
  }

  const mutation = editing ? updateMutation : createMutation;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">Skills</h1>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Add
        </button>
      </div>

      <div className="mt-6">
        <AdminTable<Skill>
          columns={[
            { key: 'name', header: 'Name' },
            { key: 'category', header: 'Category' },
            { key: 'level', header: 'Level' },
          ]}
          rows={skills}
          getRowId={(row) => row.id}
          onEdit={openEdit}
          onDelete={setDeleteTarget}
          isLoading={isLoading}
          emptyMessage="No skills yet — add your first one."
        />
      </div>

      <AdminDialog open={dialogOpen} onClose={() => setDialogOpen(false)} titleId="skill-dialog-title">
        <h2 id="skill-dialog-title" className="text-lg font-semibold text-slate-900">
          {editing ? 'Edit skill' : 'Add skill'}
        </h2>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="skill-name" className="mb-1.5 block text-sm font-medium text-slate-700">
              Name
            </label>
            <input
              id="skill-name"
              required
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="skill-category" className="mb-1.5 block text-sm font-medium text-slate-700">
              Category
            </label>
            <input
              id="skill-category"
              required
              list="skill-category-options"
              value={form.category}
              onChange={(event) => setForm({ ...form, category: event.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
            <datalist id="skill-category-options">
              <option value="Frontend" />
              <option value="Backend" />
              <option value="Databases" />
              <option value="DevOps & Tools" />
            </datalist>
          </div>
          <div>
            <label htmlFor="skill-level" className="mb-1.5 block text-sm font-medium text-slate-700">
              Level
            </label>
            <select
              id="skill-level"
              value={form.level}
              onChange={(event) => setForm({ ...form, level: event.target.value as SkillLevel })}
              className={ADMIN_INPUT_CLASS}
            >
              {LEVEL_OPTIONS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="skill-icon" className="mb-1.5 block text-sm font-medium text-slate-700">
              Icon
            </label>
            <select
              id="skill-icon"
              value={form.icon}
              onChange={(event) => setForm({ ...form, icon: event.target.value })}
              className={ADMIN_INPUT_CLASS}
            >
              {ICON_OPTIONS.map((icon) => (
                <option key={icon} value={icon}>
                  {icon}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="skill-order" className="mb-1.5 block text-sm font-medium text-slate-700">
              Sort order
            </label>
            <input
              id="skill-order"
              type="number"
              value={form.sortOrder}
              onChange={(event) => setForm({ ...form, sortOrder: Number(event.target.value) })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setDialogOpen(false)}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {mutation.isPending ? 'Saving…' : 'Save'}
            </button>
          </div>
          {mutation.isError && (
            <p role="alert" className="text-sm text-red-600">
              {mutation.error instanceof ApiError ? mutation.error.message : 'Failed to save. Please try again.'}
            </p>
          )}
        </form>
      </AdminDialog>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete skill"
        message={`Delete "${deleteTarget?.name ?? ''}"? This can't be undone.`}
        isPending={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
```

- [ ] **Step 3: Wire the route into `src/App.tsx`** — add the import and `<Route path="skills" element={<Skills />} />` before the `/admin` catch-all.

- [ ] **Step 4: Run the full test suite, typecheck, and build** — Run: `npm test && npm run typecheck && npm run build` — expect PASS.

- [ ] **Step 5: Commit**

```bash
git add src/api/skills.ts src/admin/pages/Skills.tsx src/App.tsx
git commit -m "Add admin Skills CRUD page"
```

---

### Task 10: Admin Education page

**Files:**
- Modify: `src/api/education.ts`
- Create: `src/admin/pages/Education.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `useEducation()` (existing), `AdminTable`, `AdminDialog`, `ConfirmDialog`, `AdminField`/`ADMIN_INPUT_CLASS`, `ApiError`.
- Produces: `useCreateEducation()`, `useUpdateEducation()`, `useDeleteEducation()` (`src/api/education.ts`), invalidating `['education']`. `Education` page, wired at `/admin/education`.

- [ ] **Step 1: Add mutations to `src/api/education.ts`** (append, merge the `@tanstack/react-query` import):

```ts
export interface EducationInput {
  institution: string;
  degree: string;
  startDate?: string;
  endDate?: string | null;
  description?: string;
  sortOrder?: number;
}

export function createEducation(input: EducationInput): Promise<Education> {
  return apiFetch<Education>('/api/admin/education', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateEducation(id: number, input: Partial<EducationInput>): Promise<Education> {
  return apiFetch<Education>(`/api/admin/education/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function deleteEducation(id: number): Promise<void> {
  return apiFetch<void>(`/api/admin/education/${id}`, { method: 'DELETE' });
}

export function useCreateEducation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createEducation,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['education'] }),
  });
}

export function useUpdateEducation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: Partial<EducationInput> }) => updateEducation(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['education'] }),
  });
}

export function useDeleteEducation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteEducation,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['education'] }),
  });
}
```

- [ ] **Step 2: Create `src/admin/pages/Education.tsx`** (same "currently studying" nullable-`endDate` pattern as Task 7's Experience page):

```tsx
import { useState, type FormEvent } from 'react';
import { useEducation, useCreateEducation, useUpdateEducation, useDeleteEducation } from '@/api/education';
import { AdminTable } from '@/admin/components/AdminTable';
import { AdminDialog } from '@/admin/components/AdminDialog';
import { ConfirmDialog } from '@/admin/components/ConfirmDialog';
import { ADMIN_INPUT_CLASS } from '@/admin/components/AdminField';
import { ApiError } from '@/api/client';
import type { Education as EducationRow } from '@/types';

interface FormState {
  institution: string;
  degree: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  description: string;
  sortOrder: number;
}

const EMPTY_FORM: FormState = {
  institution: '',
  degree: '',
  startDate: '',
  endDate: '',
  isCurrent: false,
  description: '',
  sortOrder: 0,
};

export function Education() {
  const { data: education = [], isLoading } = useEducation();
  const createMutation = useCreateEducation();
  const updateMutation = useUpdateEducation();
  const deleteMutation = useDeleteEducation();

  const [editing, setEditing] = useState<EducationRow | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<EducationRow | null>(null);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(row: EducationRow) {
    setEditing(row);
    setForm({
      institution: row.institution,
      degree: row.degree,
      startDate: row.startDate,
      endDate: row.endDate ?? '',
      isCurrent: row.endDate === null,
      description: row.description,
      sortOrder: row.sortOrder,
    });
    setDialogOpen(true);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const input = {
      institution: form.institution,
      degree: form.degree,
      startDate: form.startDate,
      endDate: form.isCurrent ? null : form.endDate,
      description: form.description,
      sortOrder: form.sortOrder,
    };
    if (editing) {
      updateMutation.mutate({ id: editing.id, input }, { onSuccess: () => setDialogOpen(false) });
    } else {
      createMutation.mutate(input, { onSuccess: () => setDialogOpen(false) });
    }
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) });
  }

  const mutation = editing ? updateMutation : createMutation;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">Education</h1>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Add
        </button>
      </div>

      <div className="mt-6">
        <AdminTable<EducationRow>
          columns={[
            { key: 'institution', header: 'Institution' },
            { key: 'degree', header: 'Degree' },
            { key: 'endDate', header: 'End', render: (row) => row.endDate ?? 'Present' },
          ]}
          rows={education}
          getRowId={(row) => row.id}
          onEdit={openEdit}
          onDelete={setDeleteTarget}
          isLoading={isLoading}
          emptyMessage="No education entries yet — add your first one."
        />
      </div>

      <AdminDialog open={dialogOpen} onClose={() => setDialogOpen(false)} titleId="education-dialog-title">
        <h2 id="education-dialog-title" className="text-lg font-semibold text-slate-900">
          {editing ? 'Edit education' : 'Add education'}
        </h2>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="edu-institution" className="mb-1.5 block text-sm font-medium text-slate-700">
              Institution
            </label>
            <input
              id="edu-institution"
              required
              value={form.institution}
              onChange={(event) => setForm({ ...form, institution: event.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="edu-degree" className="mb-1.5 block text-sm font-medium text-slate-700">
              Degree
            </label>
            <input
              id="edu-degree"
              required
              value={form.degree}
              onChange={(event) => setForm({ ...form, degree: event.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="edu-start" className="mb-1.5 block text-sm font-medium text-slate-700">
                Start date
              </label>
              <input
                id="edu-start"
                placeholder="YYYY-MM"
                value={form.startDate}
                onChange={(event) => setForm({ ...form, startDate: event.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="edu-end" className="mb-1.5 block text-sm font-medium text-slate-700">
                End date
              </label>
              <input
                id="edu-end"
                placeholder="YYYY-MM"
                disabled={form.isCurrent}
                value={form.endDate}
                onChange={(event) => setForm({ ...form, endDate: event.target.value })}
                className={`${ADMIN_INPUT_CLASS} disabled:bg-slate-100 disabled:text-slate-400`}
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.isCurrent}
              onChange={(event) => setForm({ ...form, isCurrent: event.target.checked })}
              className="rounded border-slate-300"
            />
            Currently studying here
          </label>
          <div>
            <label htmlFor="edu-description" className="mb-1.5 block text-sm font-medium text-slate-700">
              Description
            </label>
            <textarea
              id="edu-description"
              rows={3}
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="edu-order" className="mb-1.5 block text-sm font-medium text-slate-700">
              Sort order
            </label>
            <input
              id="edu-order"
              type="number"
              value={form.sortOrder}
              onChange={(event) => setForm({ ...form, sortOrder: Number(event.target.value) })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setDialogOpen(false)}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {mutation.isPending ? 'Saving…' : 'Save'}
            </button>
          </div>
          {mutation.isError && (
            <p role="alert" className="text-sm text-red-600">
              {mutation.error instanceof ApiError ? mutation.error.message : 'Failed to save. Please try again.'}
            </p>
          )}
        </form>
      </AdminDialog>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete education entry"
        message={`Delete "${deleteTarget?.institution ?? ''}"? This can't be undone.`}
        isPending={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
```

- [ ] **Step 3: Wire the route into `src/App.tsx`** — add the import and `<Route path="education" element={<Education />} />` before the `/admin` catch-all.

- [ ] **Step 4: Run the full test suite, typecheck, and build** — Run: `npm test && npm run typecheck && npm run build` — expect PASS.

- [ ] **Step 5: Commit**

```bash
git add src/api/education.ts src/admin/pages/Education.tsx src/App.tsx
git commit -m "Add admin Education CRUD page"
```

---

### Task 11: Admin Settings page

**Files:**
- Modify: `src/api/settings.ts`
- Create: `src/admin/pages/Settings.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `useSettings()` (existing), `ImageUploadField` (Task 1), `AdminField`/`ADMIN_INPUT_CLASS` (Task 2), `getFontStack` (existing, `@/config/fonts`), `ApiError`.
- Produces: `useUpdateSettings()` mutation hook (`src/api/settings.ts`) — `PUT /api/admin/settings`, invalidates `['settings']`. `Settings` page, wired at `/admin/settings`. This is the page the spec's §5 admin-configurable theming (accent color, fonts, theme mode) lands on.

- [ ] **Step 1: Add the update mutation to `src/api/settings.ts`** (append, merge the `@tanstack/react-query` import):

```ts
export interface SettingsUpdateInput {
  heroHeadline?: string;
  heroSubtext?: string;
  themeMode?: ThemeMode;
  accentColor?: string;
  fontHeading?: FontKey;
  fontBody?: FontKey;
  seoTitle?: string;
  seoDescription?: string;
  ogImageUrl?: string | null;
}

export function updateSettings(input: SettingsUpdateInput): Promise<SiteSettings> {
  return apiFetch<SiteSettings>('/api/admin/settings', {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateSettings,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['settings'] }),
  });
}
```

`SettingsUpdateInput` needs `ThemeMode, FontKey` imported from `@/types` alongside the existing `SiteSettings` import at the top of the file.

- [ ] **Step 2: Create `src/admin/pages/Settings.tsx`.** The font `<select>` uses friendly labels for the curated `FontKey` enum (matching `src/config/fonts.ts`'s comment about `clash-display` rendering as Unbounded — the admin-facing label still says "Clash Display", exactly as that file's own comment specifies). The accent-color field is a native color picker plus a live swatch and hex text mirror; a failed save (e.g. insufficient contrast, rejected by the backend's `meetsContrastMinimum` check) surfaces the backend's exact `ApiError.message`.

```tsx
import { useEffect, useState, type FormEvent } from 'react';
import { useSettings, useUpdateSettings } from '@/api/settings';
import { ImageUploadField } from '@/admin/components/ImageUploadField';
import { ADMIN_INPUT_CLASS } from '@/admin/components/AdminField';
import { ApiError } from '@/api/client';
import type { FontKey, ThemeMode } from '@/types';

interface FormState {
  heroHeadline: string;
  heroSubtext: string;
  themeMode: ThemeMode;
  accentColor: string;
  fontHeading: FontKey;
  fontBody: FontKey;
  seoTitle: string;
  seoDescription: string;
  ogImageUrl: string | null;
}

const FONT_OPTIONS: FontKey[] = ['sora', 'space-grotesk', 'clash-display', 'inter', 'ibm-plex-sans', 'jetbrains-mono'];

const FONT_LABELS: Record<FontKey, string> = {
  sora: 'Sora',
  'space-grotesk': 'Space Grotesk',
  'clash-display': 'Clash Display',
  inter: 'Inter',
  'ibm-plex-sans': 'IBM Plex Sans',
  'jetbrains-mono': 'JetBrains Mono',
};

export function Settings() {
  const { data: settings, isLoading } = useSettings();
  const mutation = useUpdateSettings();
  const [form, setForm] = useState<FormState | null>(null);

  useEffect(() => {
    if (settings) {
      setForm({
        heroHeadline: settings.heroHeadline,
        heroSubtext: settings.heroSubtext,
        themeMode: settings.themeMode,
        accentColor: settings.accentColor,
        fontHeading: settings.fontHeading,
        fontBody: settings.fontBody,
        seoTitle: settings.seoTitle,
        seoDescription: settings.seoDescription,
        ogImageUrl: settings.ogImageUrl,
      });
    }
  }, [settings]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!form) return;
    mutation.mutate(form);
  }

  if (isLoading || !form) {
    return <p className="text-sm text-slate-500">Loading…</p>;
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-900">Settings</h1>
      <form onSubmit={handleSubmit} className="mt-6 max-w-2xl space-y-5">
        <div>
          <label htmlFor="settings-headline" className="mb-1.5 block text-sm font-medium text-slate-700">
            Hero headline
          </label>
          <input
            id="settings-headline"
            required
            value={form.heroHeadline}
            onChange={(event) => setForm({ ...form, heroHeadline: event.target.value })}
            className={ADMIN_INPUT_CLASS}
          />
        </div>
        <div>
          <label htmlFor="settings-subtext" className="mb-1.5 block text-sm font-medium text-slate-700">
            Hero subtext
          </label>
          <textarea
            id="settings-subtext"
            required
            rows={2}
            value={form.heroSubtext}
            onChange={(event) => setForm({ ...form, heroSubtext: event.target.value })}
            className={ADMIN_INPUT_CLASS}
          />
        </div>
        <div>
          <label htmlFor="settings-theme-mode" className="mb-1.5 block text-sm font-medium text-slate-700">
            Default theme mode
          </label>
          <select
            id="settings-theme-mode"
            value={form.themeMode}
            onChange={(event) => setForm({ ...form, themeMode: event.target.value as ThemeMode })}
            className={ADMIN_INPUT_CLASS}
          >
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </select>
        </div>
        <div>
          <label htmlFor="settings-accent" className="mb-1.5 block text-sm font-medium text-slate-700">
            Accent color
          </label>
          <div className="flex items-center gap-3">
            <input
              id="settings-accent"
              type="color"
              value={form.accentColor}
              onChange={(event) => setForm({ ...form, accentColor: event.target.value })}
              className="h-10 w-14 cursor-pointer rounded border border-slate-300"
            />
            <input
              type="text"
              value={form.accentColor}
              onChange={(event) => setForm({ ...form, accentColor: event.target.value })}
              pattern="^#[0-9a-fA-F]{6}$"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Must have enough contrast against the selected theme's background — the save will fail with an
            explanation if it doesn't.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="settings-font-heading" className="mb-1.5 block text-sm font-medium text-slate-700">
              Heading font
            </label>
            <select
              id="settings-font-heading"
              value={form.fontHeading}
              onChange={(event) => setForm({ ...form, fontHeading: event.target.value as FontKey })}
              className={ADMIN_INPUT_CLASS}
            >
              {FONT_OPTIONS.map((font) => (
                <option key={font} value={font}>
                  {FONT_LABELS[font]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="settings-font-body" className="mb-1.5 block text-sm font-medium text-slate-700">
              Body font
            </label>
            <select
              id="settings-font-body"
              value={form.fontBody}
              onChange={(event) => setForm({ ...form, fontBody: event.target.value as FontKey })}
              className={ADMIN_INPUT_CLASS}
            >
              {FONT_OPTIONS.map((font) => (
                <option key={font} value={font}>
                  {FONT_LABELS[font]}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="settings-seo-title" className="mb-1.5 block text-sm font-medium text-slate-700">
            SEO title
          </label>
          <input
            id="settings-seo-title"
            required
            value={form.seoTitle}
            onChange={(event) => setForm({ ...form, seoTitle: event.target.value })}
            className={ADMIN_INPUT_CLASS}
          />
        </div>
        <div>
          <label htmlFor="settings-seo-description" className="mb-1.5 block text-sm font-medium text-slate-700">
            SEO description
          </label>
          <textarea
            id="settings-seo-description"
            required
            rows={2}
            value={form.seoDescription}
            onChange={(event) => setForm({ ...form, seoDescription: event.target.value })}
            className={ADMIN_INPUT_CLASS}
          />
        </div>
        <ImageUploadField
          label="OG image"
          value={form.ogImageUrl}
          onChange={(url) => setForm({ ...form, ogImageUrl: url })}
        />
        <button
          type="submit"
          disabled={mutation.isPending}
          className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
        >
          {mutation.isPending ? 'Saving…' : 'Save changes'}
        </button>
        {mutation.isSuccess && (
          <p role="status" className="text-sm text-green-600">
            Saved.
          </p>
        )}
        {mutation.isError && (
          <p role="alert" className="text-sm text-red-600">
            {mutation.error instanceof ApiError ? mutation.error.message : 'Failed to save. Please try again.'}
          </p>
        )}
      </form>
    </div>
  );
}
```

- [ ] **Step 3: Wire the route into `src/App.tsx`** — add the import and `<Route path="settings" element={<Settings />} />` before the `/admin` catch-all.

- [ ] **Step 4: Run the full test suite, typecheck, and build** — Run: `npm test && npm run typecheck && npm run build` — expect PASS.

- [ ] **Step 5: Commit**

```bash
git add src/api/settings.ts src/admin/pages/Settings.tsx src/App.tsx
git commit -m "Add admin Settings page (theme, fonts, SEO)"
```

---

### Task 12: Admin Messages page and Dashboard wiring

**Files:**
- Create: `src/admin/pages/Messages.tsx`
- Modify: `src/admin/pages/Dashboard.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `useMessages()`, `useMarkMessageRead()`, `useDeleteMessage()` (Task 4), `AdminTable`, `ConfirmDialog`, `AdminDialog`, `EmptyState`.
- Produces: `Messages` page, wired at `/admin/messages`. `Dashboard`'s Messages stat card now shows the real count instead of `"—"`.

- [ ] **Step 1: Create `src/admin/pages/Messages.tsx`.** Unlike every other resource page, there is no create/edit form — clicking a message's subject opens a read-only detail dialog and marks it read; delete uses the shared `ConfirmDialog`. `AdminTable`'s `onEdit` prop is deliberately left unset here (there's nothing to edit), and the "view" affordance is implemented as a `render` function on the Subject column instead, so the Actions column shows only the delete icon:

```tsx
import { useState } from 'react';
import { useMessages, useMarkMessageRead, useDeleteMessage } from '@/api/messages';
import { AdminTable } from '@/admin/components/AdminTable';
import { AdminDialog } from '@/admin/components/AdminDialog';
import { ConfirmDialog } from '@/admin/components/ConfirmDialog';
import type { ContactMessage } from '@/types';

export function Messages() {
  const { data: messages = [], isLoading } = useMessages();
  const markReadMutation = useMarkMessageRead();
  const deleteMutation = useDeleteMessage();

  const [viewing, setViewing] = useState<ContactMessage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);

  function openMessage(message: ContactMessage) {
    setViewing(message);
    if (!message.isRead) {
      markReadMutation.mutate(message.id);
    }
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        setDeleteTarget(null);
        setViewing(null);
      },
    });
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-900">Messages</h1>

      <div className="mt-6">
        <AdminTable<ContactMessage>
          columns={[
            {
              key: 'subject',
              header: 'Subject',
              render: (row) => (
                <button
                  type="button"
                  onClick={() => openMessage(row)}
                  className={`text-left hover:underline ${row.isRead ? 'font-normal text-slate-700' : 'font-semibold text-slate-900'}`}
                >
                  {row.isRead ? '' : '● '}
                  {row.subject}
                </button>
              ),
            },
            { key: 'name', header: 'From' },
            { key: 'email', header: 'Email' },
            { key: 'createdAt', header: 'Received', render: (row) => new Date(row.createdAt).toLocaleDateString() },
          ]}
          rows={messages}
          getRowId={(row) => row.id}
          onDelete={setDeleteTarget}
          isLoading={isLoading}
          emptyMessage="No messages yet."
        />
      </div>

      <AdminDialog open={viewing !== null} onClose={() => setViewing(null)} titleId="message-dialog-title">
        {viewing && (
          <>
            <h2 id="message-dialog-title" className="text-lg font-semibold text-slate-900">
              {viewing.subject}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {viewing.name} &lt;{viewing.email}&gt; — {new Date(viewing.createdAt).toLocaleString()}
            </p>
            <p className="mt-4 whitespace-pre-wrap text-sm text-slate-700">{viewing.message}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(viewing)}
                className="rounded-lg px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </>
        )}
      </AdminDialog>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete message"
        message={`Delete the message from "${deleteTarget?.name ?? ''}"? This can't be undone.`}
        isPending={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
```

- [ ] **Step 2: Update `src/admin/pages/Dashboard.tsx`** — replace the placeholder Messages card. Change:

```tsx
import { FolderKanban, Briefcase, Sparkles, Mail } from 'lucide-react';
import { useProjects } from '@/api/projects';
import { useExperiences } from '@/api/experiences';
import { useSkills } from '@/api/skills';
```

to add the messages import:

```tsx
import { FolderKanban, Briefcase, Sparkles, Mail } from 'lucide-react';
import { useProjects } from '@/api/projects';
import { useExperiences } from '@/api/experiences';
import { useSkills } from '@/api/skills';
import { useMessages } from '@/api/messages';
```

and inside the `Dashboard` component, change:

```tsx
  const { data: projects = [] } = useProjects();
  const { data: experiences = [] } = useExperiences();
  const { data: skills = [] } = useSkills();
```

to:

```tsx
  const { data: projects = [] } = useProjects();
  const { data: experiences = [] } = useExperiences();
  const { data: skills = [] } = useSkills();
  const { data: messages = [] } = useMessages();
```

and change the last stat card from:

```tsx
        {/* Messages count is wired up once the admin messages API hook exists (next plan). */}
        <StatCard label="Messages" value="—" icon={Mail} />
```

to:

```tsx
        <StatCard label="Messages" value={messages.length} icon={Mail} />
```

- [ ] **Step 3: Wire the route into `src/App.tsx`** — add the import and `<Route path="messages" element={<Messages />} />` before the `/admin` catch-all.

- [ ] **Step 4: Run the full test suite, typecheck, and build** — Run: `npm test && npm run typecheck && npm run build` — expect PASS.

- [ ] **Step 5: Commit**

```bash
git add src/admin/pages/Messages.tsx src/admin/pages/Dashboard.tsx src/App.tsx
git commit -m "Add admin Messages page; wire Dashboard's message count"
```

---

### Task 13: Final verification and README update

**Files:** None created — this task verifies Tasks 1-12 together.

**Interfaces:** None.

- [ ] **Step 1: Run full verification**

Run: `npm run typecheck && npm run lint && npm test && npm run build`
Expected: all pass with zero errors.

- [ ] **Step 2: Manual dev-server check**

Run `npm run dev` (frontend) with the backend (`cd ../server && npm run dev`) also running and logged in as admin. Confirm as best as possible, being honest in the report about anything that can't be verified without real seeded data:

- Every one of the 8 sidebar nav items (`ADMIN_NAV_ITEMS`) now navigates to a real page instead of the `EmptyState` "coming soon" placeholder.
- Profile and Settings pages load the real seeded data into their form fields and save successfully (watch the network tab / server logs for a `200`, not just the UI's optimistic state).
- Each list page (Social Links, Experience, Projects, Skills, Education) can create, edit, and delete a row, and the list updates immediately without a manual refresh (query invalidation working).
- The Projects page's image gallery and the Profile/Settings pages' single-image upload actually round-trip through `POST /api/admin/uploads` and the returned `url` renders as a preview.
- The Settings page's accent-color save genuinely fails with the backend's contrast-validation message when an insufficiently-contrasting color is chosen (e.g. a near-black accent on the dark theme), and succeeds for a valid one.
- The Messages page shows the seeded/test messages, marks one read on open, and deletes correctly; the Dashboard's Messages stat card reflects the real count.
- No console errors on any of the 8 pages.

Stop both dev servers after confirming.

- [ ] **Step 3: Update `README.md`** — update the "Status" section:

```markdown
## Status

The full site is complete: all public portfolio sections, and the entire admin CMS (authentication, dashboard, and CRUD management for Profile, Social Links, Experience, Projects, Skills, Education, Settings, and Messages).
```

- [ ] **Step 4: Commit**

```bash
git add README.md
git commit -m "Update README status after completing admin CRUD pages"
```

---

## Definition of done

- [ ] `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` all pass with zero errors.
- [ ] All 8 admin sidebar nav items lead to a working page — none fall through to the `EmptyState` placeholder anymore.
- [ ] Every resource supports its full CRUD lifecycle from the admin UI (or update-only for the two singletons, Profile and Settings; view+delete-only for Messages).
- [ ] Image uploads work end-to-end through `POST /api/admin/uploads` for profile image, project images, and the OG image.
- [ ] The Settings page can change theme mode, accent color, and fonts, and surfaces the backend's contrast-validation error when it fires.
- [ ] The Dashboard's Messages stat card shows a real count.
- [ ] No admin page uses the public site's design tokens, `Button`, or `Modal` components.
