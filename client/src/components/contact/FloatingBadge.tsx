import { motion, useTransform, type MotionValue } from 'framer-motion';

interface FloatingBadgeProps {
  label: string;
  className: string;
  depth: number;
  idleDelay: number;
  revealDelay: number;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
}

// depth controls how far this badge drifts relative to the cursor-tracked
// mouseX/mouseY motion values, so badges positioned "further" from the image
// visually shift more than ones sitting closer to it — a cheap parallax-layer
// illusion without a separate physics simulation per element.
export function FloatingBadge({ label, className, depth, idleDelay, revealDelay, mouseX, mouseY }: FloatingBadgeProps) {
  const x = useTransform(mouseX, (value) => value * depth);
  const y = useTransform(mouseY, (value) => value * depth);

  return (
    <motion.div
      className={`pointer-events-none absolute select-none ${className}`}
      style={{ x, y }}
      initial={{ opacity: 0, scale: 0.7, y: 10 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.5, delay: revealDelay, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.span
        className="flex items-center justify-center rounded-xl border border-border bg-bg-surface/70 px-3 py-1.5 font-mono text-xs text-fg-muted shadow-lg backdrop-blur-sm"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: idleDelay }}
      >
        {label}
      </motion.span>
    </motion.div>
  );
}
