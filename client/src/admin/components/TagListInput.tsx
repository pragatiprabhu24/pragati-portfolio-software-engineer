import { useId, useState, type KeyboardEvent } from 'react';
import { X } from 'lucide-react';
import { addTag, removeTag } from './tagListUtils';

interface TagListInputProps {
  label: string;
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
}

export function TagListInput({ label, value, onChange, placeholder }: TagListInputProps) {
  const inputId = useId();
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
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>
      <div className="flex flex-wrap gap-2 rounded-lg border border-slate-300 bg-white p-2 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 dark:border-slate-600 dark:bg-slate-900">
        {value.map((tag) => (
          <span
            key={tag}
            className="flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700 dark:bg-slate-700 dark:text-slate-200"
          >
            {tag}
            <button
              type="button"
              onClick={() => onChange(removeTag(value, tag))}
              aria-label={`Remove ${tag}`}
              className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
            >
              <X size={14} />
            </button>
          </span>
        ))}
        <input
          id={inputId}
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={commitDraft}
          placeholder={value.length === 0 ? placeholder : undefined}
          className="min-w-[8rem] flex-1 border-none bg-transparent p-1 text-sm text-slate-900 outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
        />
      </div>
      <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">Press Enter or comma to add.</p>
    </div>
  );
}
