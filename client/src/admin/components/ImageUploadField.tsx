import { useId, useRef, type ChangeEvent } from 'react';
import { useUploadImage } from '@/api/uploads';
import { ApiError } from '@/api/client';

interface ImageUploadFieldProps {
  label: string;
  value: string | null;
  onChange: (url: string | null) => void;
}

export function ImageUploadField({ label, value, onChange }: ImageUploadFieldProps) {
  const inputId = useId();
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
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>
      <div className="flex items-center gap-4">
        {value && (
          <img src={value} alt="" className="h-16 w-16 rounded-lg border border-slate-200 object-cover dark:border-slate-700" />
        )}
        <div className="flex-1 space-y-2">
          <input
            id={inputId}
            type="text"
            value={value ?? ''}
            onChange={(event) => onChange(event.target.value || null)}
            placeholder="https://… or upload a file"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={mutation.isPending}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:text-slate-400 dark:hover:bg-slate-700"
            >
              {mutation.isPending ? 'Uploading…' : 'Upload image'}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange(null)}
                className="text-xs font-medium text-slate-400 hover:text-red-600 dark:text-slate-500 dark:hover:text-red-400"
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
            <p role="alert" className="text-xs text-red-600 dark:text-red-400">
              {mutation.error instanceof ApiError ? mutation.error.message : 'Upload failed. Please try again.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
