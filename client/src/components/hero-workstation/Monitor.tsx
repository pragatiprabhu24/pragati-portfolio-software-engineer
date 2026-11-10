import { useState } from 'react';
import { motion, type MotionValue } from 'framer-motion';
import { CodeTerminal } from './CodeTerminal';
import type { TypingSequenceState } from './useTypingSequence';

interface MonitorProps {
  typingState: TypingSequenceState;
  rotateX: MotionValue<number>;
  rotateY: MotionValue<number>;
}

export function Monitor({ typingState, rotateX, rotateY }: MonitorProps) {
  const [hovering, setHovering] = useState(false);

  return (
    <div className="relative mx-auto w-full max-w-3xl" style={{ perspective: 1600 }}>
      {/* Ambient green + purple light behind the screen. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/4 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-emerald-500/[0.12] blur-[90px]" />
        <div className="absolute right-1/4 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/[0.18] blur-[90px]" />
      </div>

      <motion.div
        onHoverStart={() => setHovering(true)}
        onHoverEnd={() => setHovering(false)}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        animate={{ z: hovering ? 14 : 0, scale: hovering ? 1.008 : 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 24 }}
        className="relative rounded-2xl border border-white/10 bg-gradient-to-b from-[#12151c] to-[#0a0c11] p-3 shadow-[0_30px_80px_rgba(0,0,0,0.55)] sm:p-4"
      >
        {/* Thin glowing border, brighter on hover. */}
        <motion.div
          aria-hidden="true"
          animate={{ opacity: hovering ? 0.7 : 0.35 }}
          className="pointer-events-none absolute -inset-px rounded-2xl border border-accent/50"
        />

        <div className="relative aspect-video overflow-hidden rounded-lg border border-black/60 bg-black">
          <motion.div animate={{ filter: hovering ? 'brightness(1.12)' : 'brightness(1)' }} className="h-full w-full">
            <CodeTerminal state={typingState} />
          </motion.div>

          {/* Glass reflection. */}
          <motion.div
            aria-hidden="true"
            animate={{ opacity: hovering ? 0.16 : 0.08, x: hovering ? 8 : 0 }}
            transition={{ duration: 0.4 }}
            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white to-transparent"
            style={{ mixBlendMode: 'overlay' }}
          />

          {/* Subtle scanlines, hover-only. */}
          {hovering && (
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.05 }}
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage: 'repeating-linear-gradient(0deg, rgb(var(--fg)) 0px, transparent 1px, transparent 3px)',
              }}
            />
          )}
        </div>

        {/* Monitor stand. */}
        <div className="mx-auto mt-3 h-6 w-16 rounded-b-md bg-gradient-to-b from-[#0a0c11] to-[#05070a]" />
        <div className="mx-auto h-1.5 w-32 rounded-full bg-[#05070a]" />
      </motion.div>
    </div>
  );
}
