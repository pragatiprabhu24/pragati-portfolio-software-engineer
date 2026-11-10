import { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';

interface BridgeSegmentProps {
  label: string;
  reducedMotion: boolean;
  active: boolean;
  isDesktop: boolean;
}

function BridgeSegment({ label, reducedMotion, active, isDesktop }: BridgeSegmentProps) {
  return (
    <div className="relative flex h-8 w-16 items-center justify-center sm:h-px sm:w-20" aria-hidden="true">
      <div className="h-full w-px bg-border sm:h-px sm:w-full" />
      {!reducedMotion && active && (
        <motion.span
          className="absolute h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_8px_rgb(var(--accent)/0.8)]"
          animate={isDesktop ? { left: ['0%', '100%', '0%'] } : { top: ['0%', '100%', '0%'] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
        />
      )}
      <span className="absolute -bottom-5 whitespace-nowrap font-mono text-[0.6rem] uppercase tracking-[0.1em] text-fg-muted/60 sm:-bottom-6">
        {label}
      </span>
    </div>
  );
}

interface BridgeNodeProps {
  name: string;
}

function BridgeNode({ name }: BridgeNodeProps) {
  return (
    <span className="rounded-full border border-accent/25 bg-accent/5 px-4 py-2 text-sm font-semibold text-accent">
      {name}
    </span>
  );
}

interface FullStackBridgeProps {
  reducedMotion: boolean;
}

// Desktop-only check, read once — same one-shot convention used across
// this codebase's other section components for layout branching.
function useIsDesktopLayout(): boolean {
  const [isDesktop] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 640px)').matches);
  return isDesktop;
}

export function FullStackBridge({ reducedMotion }: FullStackBridgeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const isDesktop = useIsDesktopLayout();

  return (
    <div className="mx-auto max-w-lg px-6 text-center">
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.5 }}
        className="font-mono text-xs uppercase tracking-[0.25em] text-accent/80"
      >
        Frontend talks to Backend
      </motion.p>

      <div ref={ref} className="mt-10 flex flex-col items-center gap-6 sm:flex-row sm:justify-center sm:gap-0">
        <BridgeNode name="React" />
        <BridgeSegment label="API Request" reducedMotion={reducedMotion} active={inView} isDesktop={isDesktop} />
        <BridgeNode name="Spring Boot" />
        <BridgeSegment label="Data" reducedMotion={reducedMotion} active={inView} isDesktop={isDesktop} />
        <BridgeNode name="PostgreSQL" />
      </div>
    </div>
  );
}
