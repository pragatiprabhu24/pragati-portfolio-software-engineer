import type { ReactNode } from 'react';

interface AdminFieldProps {
  label: string;
  htmlFor: string;
  error?: string;
  children: ReactNode;
}

export function AdminField({ label, htmlFor, error, children }: AdminFieldProps) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
      {error && (
        <p role="alert" className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export const ADMIN_INPUT_CLASS =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500';
