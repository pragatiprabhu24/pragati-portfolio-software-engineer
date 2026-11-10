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
    createMutation.reset();
    setEditing(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(link: SocialLink) {
    createMutation.reset();
    updateMutation.reset();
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
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Social Links</h1>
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
        <h2 id="social-link-dialog-title" className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          {editing ? 'Edit social link' : 'Add social link'}
        </h2>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="link-platform" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
            <label htmlFor="link-url" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
            <label htmlFor="link-order" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700"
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
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">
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
