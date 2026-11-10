import { motion } from 'framer-motion';

interface KeyboardKeyProps {
  label: string;
  width: number;
  pressed: boolean;
  strong: boolean;
  hovered: boolean;
  onHoverStart: () => void;
  onHoverEnd: () => void;
}

export function KeyboardKey({ label, width, pressed, strong, hovered, onHoverStart, onHoverEnd }: KeyboardKeyProps) {
  const pressDepth = pressed ? (strong ? 4 : 2.5) : hovered ? -1 : 0;

  return (
    <motion.div
      onHoverStart={onHoverStart}
      onHoverEnd={onHoverEnd}
      style={{ width: `calc(var(--ku) * ${width})`, height: 'var(--ku)' }}
      animate={{
        y: pressDepth,
        boxShadow: pressed
          ? '0 0 10px rgb(var(--accent) / 0.55), inset 0 1px 0 rgba(255,255,255,0.08)'
          : '0 2px 0 rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.05)',
      }}
      transition={{ type: 'spring', stiffness: 700, damping: 24, mass: 0.35 }}
      className={`flex items-center justify-center rounded-[5px] border text-[0.55em] font-medium uppercase tracking-wide transition-colors duration-150 ${
        pressed
          ? 'border-accent/70 bg-[#161c26] text-fg'
          : hovered
            ? 'border-white/15 bg-[#0f141c] text-fg-muted'
            : 'border-white/[0.06] bg-[#0b0f16] text-fg-muted/70'
      }`}
    >
      {label}
    </motion.div>
  );
}
