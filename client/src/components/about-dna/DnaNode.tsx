import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { DnaNodeContent } from './aboutDnaContent';

interface DnaNodeProps {
  node: DnaNodeContent;
  style: { left: string; top: string };
}

export function DnaNode({ node, style }: DnaNodeProps) {
  const [open, setOpen] = useState(false);
  const panelSide = Math.cos((node.angle * Math.PI) / 180) >= 0 ? 'left' : 'right';

  return (
    <div
      className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
      style={style}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <motion.button
        type="button"
        whileHover={{ scale: 1.08 }}
        animate={{ boxShadow: open ? '0 0 22px rgb(var(--accent) / 0.5)' : '0 0 0px rgb(var(--accent) / 0)' }}
        className="flex flex-col items-center gap-1 rounded-2xl border border-white/10 bg-bg-surface/70 px-4 py-3 text-center backdrop-blur"
        data-cursor="hover"
      >
        <span className="text-lg" aria-hidden="true">
          {node.icon}
        </span>
        <span className="whitespace-nowrap text-[0.65rem] font-medium uppercase tracking-[0.12em] text-fg-muted">
          {node.label}
        </span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: panelSide === 'left' ? 6 : 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            style={{ originY: 0 }}
            className={`absolute top-full z-20 mt-3 w-56 rounded-xl border border-accent/20 bg-bg-surface/90 p-4 text-left shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-md ${
              panelSide === 'left' ? 'left-0' : 'right-0'
            }`}
          >
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent">{node.label}</p>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">{node.description}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
