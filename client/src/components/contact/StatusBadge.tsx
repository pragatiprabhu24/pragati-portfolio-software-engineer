import { motion } from 'framer-motion';

export function StatusBadge() {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-border bg-bg-surface/60 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.15em] text-fg-muted backdrop-blur">
      <span className="relative flex h-2 w-2">
        <motion.span
          className="absolute inline-flex h-full w-full rounded-full bg-accent"
          animate={{ scale: [1, 2.2], opacity: [0.6, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
        />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
      </span>
      Available for opportunities
    </span>
  );
}
