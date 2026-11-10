export function TechBadge({ label }: { label: string }) {
  return (
    <span className="rounded-full border border-accent/25 bg-accent/5 px-3 py-1 text-xs font-medium text-accent">
      {label}
    </span>
  );
}
