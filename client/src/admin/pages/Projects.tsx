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
    createMutation.reset();
    setEditing(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(row: Project) {
    createMutation.reset();
    updateMutation.reset();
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
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Projects</h1>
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
        <h2 id="project-dialog-title" className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          {editing ? 'Edit project' : 'Add project'}
        </h2>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="proj-name" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Name
            </label>
            <input
              id="proj-name"
              required
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
            {editing && <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">Slug: {editing.slug} (auto-generated from name)</p>}
          </div>
          <div>
            <label htmlFor="proj-description" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
            <label htmlFor="proj-detailed" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
            <label htmlFor="proj-category" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
              <label htmlFor="proj-github" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
              <label htmlFor="proj-live" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(event) => setForm({ ...form, featured: event.target.checked })}
              className="rounded border-slate-300 dark:border-slate-600 dark:bg-slate-900"
            />
            Featured
          </label>
          <div>
            <label htmlFor="proj-order" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
        title="Delete project"
        message={`Delete "${deleteTarget?.name ?? ''}"? This can't be undone.`}
        isPending={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
