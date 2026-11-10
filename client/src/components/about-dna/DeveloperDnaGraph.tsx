import { useMemo, type MouseEvent } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useIsCoarsePointer } from '@/hooks/useIsCoarsePointer';
import { DNA_NODES } from './aboutDnaContent';
import { DnaNode } from './DnaNode';

const RADIUS_PERCENT = 40;

interface NodePosition {
  left: string;
  top: string;
  x: number;
  y: number;
}

function computePosition(angleDeg: number): NodePosition {
  const radians = (angleDeg * Math.PI) / 180;
  const x = 50 + RADIUS_PERCENT * Math.cos(radians);
  const y = 50 + RADIUS_PERCENT * Math.sin(radians);
  return { left: `${x}%`, top: `${y}%`, x, y };
}

export function DeveloperDnaGraph({ name, title }: { name: string; title: string }) {
  const isCoarsePointer = useIsCoarsePointer();
  const positions = useMemo(() => DNA_NODES.map((node) => computePosition(node.angle)), []);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const glowX = useSpring(mouseX, { stiffness: 90, damping: 20 });
  const glowY = useSpring(mouseY, { stiffness: 90, damping: 20 });
  const glowBackground = useTransform([glowX, glowY], ([gx, gy]) =>
    `radial-gradient(220px circle at ${(gx as number) * 100}% ${(gy as number) * 100}%, rgb(var(--accent) / 0.35), transparent 70%)`,
  );

  function handleMouseMove(event: MouseEvent<HTMLDivElement>) {
    if (isCoarsePointer) return;
    const rect = event.currentTarget.getBoundingClientRect();
    mouseX.set((event.clientX - rect.left) / rect.width);
    mouseY.set((event.clientY - rect.top) / rect.height);
  }

  function handleMouseLeave() {
    mouseX.set(0.5);
    mouseY.set(0.5);
  }

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={{ opacity: 0, scale: 0.94 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      className="relative mx-auto aspect-square w-full max-w-[30rem] sm:max-w-[34rem]"
    >
      {/* Center-following ambient glow. */}
      <motion.div
        aria-hidden="true"
        style={{ background: glowBackground }}
        className="pointer-events-none absolute inset-0 -z-10 rounded-full blur-2xl"
      />

      {/* Connecting lines + traveling particles. */}
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
        {positions.map((pos, i) => (
          <line
            key={`line-${i}`}
            x1={50}
            y1={50}
            x2={pos.x}
            y2={pos.y}
            stroke="rgb(var(--accent) / 0.25)"
            strokeWidth={0.3}
          />
        ))}
        {positions.map((pos, i) => (
          <motion.circle
            key={`particle-${i}`}
            r={0.7}
            fill="rgb(var(--accent))"
            animate={{ cx: [50, pos.x, 50], cy: [50, pos.y, 50], opacity: [0, 1, 0] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut', delay: i * 0.5 }}
          />
        ))}
      </svg>

      {/* Center node with a breathing pulse. */}
      <div className="absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
        <motion.div
          aria-hidden="true"
          animate={{ scale: [1, 1.15, 1], opacity: [0.35, 0.6, 0.35] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-0 -z-10 rounded-full bg-accent/30 blur-xl"
        />
        <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full border border-accent/40 bg-bg-surface/80 text-center shadow-[0_0_30px_rgb(var(--accent)/0.25)] backdrop-blur sm:h-32 sm:w-32">
          <p className="font-heading text-sm font-semibold uppercase tracking-wide text-fg sm:text-base">{name.split(' ')[0]}</p>
          <p className="mt-1 px-3 text-[0.55rem] uppercase tracking-[0.1em] text-fg-muted sm:text-[0.6rem]">{title}</p>
        </div>
      </div>

      {DNA_NODES.map((node, i) => (
        <DnaNode key={node.id} node={node} style={{ left: positions[i]?.left ?? '50%', top: positions[i]?.top ?? '50%' }} />
      ))}
    </motion.div>
  );
}
