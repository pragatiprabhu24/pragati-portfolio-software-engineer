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
    createMutation.reset();
    setEditing(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(row: ExperienceRow) {
    createMutation.reset();
    updateMutation.reset();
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
      endDate: form.isCurrent || !form.endDate.trim() ? null : form.endDate,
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
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Experience</h1>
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
        <h2 id="experience-dialog-title" className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          {editing ? 'Edit experience' : 'Add experience'}
        </h2>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="exp-company" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
            <label htmlFor="exp-position" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
            <label htmlFor="exp-location" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
              <label htmlFor="exp-start" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
              <label htmlFor="exp-end" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                End date
              </label>
              <input
                id="exp-end"
                placeholder="YYYY-MM"
                disabled={form.isCurrent}
                value={form.endDate}
                onChange={(event) => setForm({ ...form, endDate: event.target.value })}
                className={`${ADMIN_INPUT_CLASS} disabled:bg-slate-100 disabled:text-slate-400 dark:disabled:bg-slate-700 dark:disabled:text-slate-500`}
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={form.isCurrent}
              onChange={(event) => setForm({ ...form, isCurrent: event.target.checked })}
              className="rounded border-slate-300 dark:border-slate-600 dark:bg-slate-900"
            />
            Currently working here
          </label>
          <div>
            <label htmlFor="exp-description" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
            <label htmlFor="exp-order" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
        title="Delete experience"
        message={`Delete "${deleteTarget?.position ?? ''} at ${deleteTarget?.company ?? ''}"? This can't be undone.`}
        isPending={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
