import { motion } from 'framer-motion';

interface UniverseCoreProps {
  handle: string;
  title: string;
  reducedMotion: boolean;
}

const ORBIT_DOTS = [0, 120, 240];

export function UniverseCore({ handle, title, reducedMotion }: UniverseCoreProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.7, filter: 'blur(10px)' }}
      whileInView={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 flex h-32 w-32 items-center justify-center sm:h-40 sm:w-40"
    >
      {/* Outer animated ring. */}
      {!reducedMotion && (
        <motion.span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border border-accent/25"
          animate={{ rotate: 360 }}
          transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
          style={{ borderStyle: 'dashed' }}
        />
      )}

      {/* Soft pulse. */}
      {!reducedMotion && (
        <motion.span
          aria-hidden="true"
          className="absolute inset-2 rounded-full bg-accent/10"
          animate={{ scale: [1, 1.12, 1], opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      {/* Tiny orbiting dots. */}
      {!reducedMotion &&
        ORBIT_DOTS.map((offset) => (
          <motion.span
            key={offset}
            aria-hidden="true"
            className="absolute inset-0"
            animate={{ rotate: 360 }}
            transition={{ duration: 14, repeat: Infinity, ease: 'linear', delay: -(offset / 360) * 14 }}
          >
            <span className="absolute -top-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-accent shadow-[0_0_8px_rgb(var(--accent)/0.8)]" />
          </motion.span>
        ))}

      <span className="absolute inset-4 rounded-full border border-border bg-bg-surface/70 shadow-[0_0_60px_rgb(var(--accent)/0.15)] backdrop-blur-sm" />

      <div className="relative z-10 flex flex-col items-center justify-center text-center">
        <span className="font-heading text-sm font-bold tracking-tight text-accent sm:text-base">{handle}</span>
        <span className="mt-1 text-[0.55rem] uppercase tracking-[0.15em] text-fg-muted sm:text-[0.6rem]">{title}</span>
      </div>
    </motion.div>
  );
}
