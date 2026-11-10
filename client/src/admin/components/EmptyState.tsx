interface EmptyStateProps {
  message: string;
}

export function EmptyState({ message }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 py-16 text-center dark:border-slate-600">
      <p className="text-sm text-slate-500 dark:text-slate-400">{message}</p>
    </div>
  );
}
