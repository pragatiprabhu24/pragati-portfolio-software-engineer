import { useEffect, useRef, useState, type FormEvent } from 'react';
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
  const seededRef = useRef(false);

  useEffect(() => {
    if (profile && !seededRef.current) {
      seededRef.current = true;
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
    return <p className="text-sm text-slate-500 dark:text-slate-400">Loading…</p>;
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Profile</h1>
      <form onSubmit={handleSubmit} className="mt-6 max-w-2xl space-y-5">
        <div>
          <label htmlFor="profile-name" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
          <label htmlFor="profile-title" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
          <label htmlFor="profile-intro" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
          <label htmlFor="profile-about" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
          <label htmlFor="profile-resume" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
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
