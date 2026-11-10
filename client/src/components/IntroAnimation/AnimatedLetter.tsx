import { motion } from 'framer-motion';

interface AnimatedLetterProps {
  char: string;
  originX: number;
  originY: number;
  rotateFrom: number;
  scaleFrom: number;
  delay: number;
  duration: number;
}

// A cubic-bezier "back ease out" — the curve overshoots past 1 before settling,
// which is what gives the fly-in its magnetic-pull-then-settle feel without
// needing hand-tuned spring physics or multi-keyframe arrays.
const EASE_OVERSHOOT: [number, number, number, number] = [0.34, 1.56, 0.64, 1];

export function AnimatedLetter({
  char,
  originX,
  originY,
  rotateFrom,
  scaleFrom,
  delay,
  duration,
}: AnimatedLetterProps) {
  if (char === ' ') {
    return <span className="inline-block w-[0.28em]" aria-hidden="true" />;
  }

  return (
    <motion.span
      initial={{
        x: originX,
        y: originY,
        opacity: 0,
        rotate: rotateFrom,
        scale: scaleFrom,
        filter: 'blur(8px)',
      }}
      animate={{
        x: 0,
        y: 0,
        opacity: 1,
        rotate: 0,
        scale: 1,
        filter: 'blur(0px)',
      }}
      transition={{
        x: { duration, delay, ease: EASE_OVERSHOOT },
        y: { duration, delay, ease: EASE_OVERSHOOT },
        scale: { duration, delay, ease: EASE_OVERSHOOT },
        rotate: { duration: duration * 0.9, delay, ease: 'easeOut' },
        opacity: { duration: duration * 0.6, delay, ease: 'easeOut' },
        filter: { duration: duration * 0.75, delay, ease: 'easeOut' },
      }}
      className="inline-block will-change-transform"
    >
      {char}
    </motion.span>
  );
}
