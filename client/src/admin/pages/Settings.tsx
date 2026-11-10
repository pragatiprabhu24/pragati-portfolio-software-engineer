import { useEffect, useRef, useState, type FormEvent } from 'react';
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
  const seededRef = useRef(false);

  useEffect(() => {
    if (settings && !seededRef.current) {
      seededRef.current = true;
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
    return <p className="text-sm text-slate-500 dark:text-slate-400">Loading…</p>;
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Settings</h1>
      <form onSubmit={handleSubmit} className="mt-6 max-w-2xl space-y-5">
        <div>
          <label htmlFor="settings-headline" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
          <label htmlFor="settings-subtext" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
          <label htmlFor="settings-theme-mode" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
          <label htmlFor="settings-accent" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Accent color
          </label>
          <div className="flex items-center gap-3">
            <input
              id="settings-accent"
              type="color"
              value={form.accentColor}
              onChange={(event) => setForm({ ...form, accentColor: event.target.value })}
              className="h-10 w-14 cursor-pointer rounded border border-slate-300 dark:border-slate-600"
            />
            <input
              type="text"
              aria-label="Accent color hex value"
              value={form.accentColor}
              onChange={(event) => setForm({ ...form, accentColor: event.target.value })}
              pattern="^#[0-9a-fA-F]{6}$"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
            Must have enough contrast against the selected theme's background — the save will fail with an
            explanation if it doesn't.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="settings-font-heading" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
            <label htmlFor="settings-font-body" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
          <label htmlFor="settings-seo-title" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
          <label htmlFor="settings-seo-description" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
          <p role="status" className="text-sm text-green-600 dark:text-green-400">
            Saved.
          </p>
        )}
        {mutation.isError && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {mutation.error instanceof ApiError ? mutation.error.message : 'Failed to save. Please try again.'}
          </p>
        )}
      </form>
    </div>
  );
}
