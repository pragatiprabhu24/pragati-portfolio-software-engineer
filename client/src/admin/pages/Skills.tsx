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
    createMutation.reset();
    setEditing(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(row: Skill) {
    createMutation.reset();
    updateMutation.reset();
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
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Skills</h1>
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
        <h2 id="skill-dialog-title" className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          {editing ? 'Edit skill' : 'Add skill'}
        </h2>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="skill-name" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
            <label htmlFor="skill-category" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
            <label htmlFor="skill-level" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
            <label htmlFor="skill-icon" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
            <label htmlFor="skill-order" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
        title="Delete skill"
        message={`Delete "${deleteTarget?.name ?? ''}"? This can't be undone.`}
        isPending={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
