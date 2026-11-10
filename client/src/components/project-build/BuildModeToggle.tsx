import { Terminal } from 'lucide-react';

interface BuildModeToggleProps {
  active: boolean;
  onToggle: () => void;
}

export function BuildModeToggle({ active, onToggle }: BuildModeToggleProps) {
  return (
    <button
      onClick={onToggle}
      data-cursor="hover"
      aria-pressed={active}
      className={`flex items-center gap-2 self-start rounded-full border px-4 py-2 font-mono text-xs uppercase tracking-[0.15em] transition-colors ${
        active ? 'border-accent bg-accent/15 text-accent' : 'border-border text-fg-muted hover:border-accent/40 hover:text-fg'
      }`}
    >
      <Terminal size={14} />
      Build Mode
      <span className={`ml-1 h-1.5 w-1.5 rounded-full ${active ? 'bg-accent' : 'bg-fg-muted/40'}`} />
    </button>
  );
}
