import { type MouseEvent } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useIsCoarsePointer } from '@/hooks/useIsCoarsePointer';
import { useTypingSequence } from './useTypingSequence';
import { Monitor } from './Monitor';
import { AnimatedKeyboard } from './AnimatedKeyboard';

const EASE = [0.16, 1, 0.3, 1] as const;

export function DeveloperWorkspace() {
  const isCoarsePointer = useIsCoarsePointer();
  const typingState = useTypingSequence();

  // One shared cursor-position source drives the monitor tilt, the keyboard
  // shift, and the desk parallax, each at a different magnitude — so the
  // whole composition reads as one physically connected object reacting to
  // the same input, rather than several independently-tracked pieces.
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 120, damping: 22 });
  const springY = useSpring(mouseY, { stiffness: 120, damping: 22 });

  const monitorRotateX = useTransform(springY, [-0.5, 0.5], [4, -4]);
  const monitorRotateY = useTransform(springX, [-0.5, 0.5], [-4, 4]);
  const keyboardX = useTransform(springX, [-0.5, 0.5], [-6, 6]);
  const keyboardY = useTransform(springY, [-0.5, 0.5], [-3, 3]);
  const deskX = useTransform(springX, [-0.5, 0.5], [-3, 3]);

  function handleMouseMove(event: MouseEvent<HTMLDivElement>) {
    if (isCoarsePointer) return;
    const rect = event.currentTarget.getBoundingClientRect();
    mouseX.set((event.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((event.clientY - rect.top) / rect.height - 0.5);
  }

  function handleMouseLeave() {
    mouseX.set(0);
    mouseY.set(0);
  }

  return (
    <div onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave} className="relative mx-auto w-full max-w-4xl px-4">
      <motion.div
        initial={{ opacity: 0, y: 70, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ type: 'spring', stiffness: 90, damping: 16, mass: 0.9 }}
      >
        <Monitor typingState={typingState} rotateX={monitorRotateX} rotateY={monitorRotateY} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ type: 'spring', stiffness: 100, damping: 18, delay: 0.35 }}
        className="relative z-10 mx-auto -mt-4 w-fit max-w-full"
      >
        <AnimatedKeyboard currentKeyId={typingState.currentKeyId} strongPress={typingState.strongPress} x={keyboardX} y={keyboardY} />
      </motion.div>

      {/* Minimal desk surface beneath the workstation. */}
      <motion.div
        aria-hidden="true"
        style={{ x: deskX }}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 1, delay: 0.6, ease: EASE }}
        className="-z-10 mx-auto -mt-8 h-24 max-w-3xl rounded-b-3xl bg-gradient-to-b from-white/[0.03] to-transparent"
      />
    </div>
  );
}
