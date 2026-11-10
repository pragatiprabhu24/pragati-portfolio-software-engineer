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
    createMutation.reset();
    setEditing(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(row: EducationRow) {
    createMutation.reset();
    updateMutation.reset();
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
      endDate: form.isCurrent || !form.endDate.trim() ? null : form.endDate,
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
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Education</h1>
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
        <h2 id="education-dialog-title" className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          {editing ? 'Edit education' : 'Add education'}
        </h2>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="edu-institution" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
            <label htmlFor="edu-degree" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
              <label htmlFor="edu-start" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
              <label htmlFor="edu-end" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                End date
              </label>
              <input
                id="edu-end"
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
            Currently studying here
          </label>
          <div>
            <label htmlFor="edu-description" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
            <label htmlFor="edu-order" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
        title="Delete education entry"
        message={`Delete "${deleteTarget?.institution ?? ''}"? This can't be undone.`}
        isPending={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
