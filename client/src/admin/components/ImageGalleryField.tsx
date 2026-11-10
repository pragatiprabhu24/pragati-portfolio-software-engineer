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
      <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>
      <div className="flex flex-wrap gap-3">
        {value.map((url) => (
          <div key={url} className="relative">
            <img src={url} alt="" className="h-20 w-20 rounded-lg border border-slate-200 object-cover dark:border-slate-700" />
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
          className="flex h-20 w-20 items-center justify-center rounded-lg border border-dashed border-slate-300 text-xs font-medium text-slate-500 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:text-slate-400 dark:hover:bg-slate-700"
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
        <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
          {mutation.error instanceof ApiError ? mutation.error.message : 'Upload failed. Please try again.'}
        </p>
      )}
    </div>
  );
}
