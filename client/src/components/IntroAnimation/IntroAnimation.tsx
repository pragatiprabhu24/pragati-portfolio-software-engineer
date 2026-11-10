import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { AnimatedLetter } from './AnimatedLetter';

interface IntroAnimationProps {
  onComplete: () => void;
}

const NAME = 'Pragati Prabhu';
const LETTER_DURATION = 0.9;

interface LetterOrigin {
  originX: number;
  originY: number;
  rotateFrom: number;
  scaleFrom: number;
  delay: number;
}

// Hand-designed per-letter origins — one entry per character of NAME (the
// space at index 7 is unused since AnimatedLetter special-cases it as a
// plain spacer). Deliberately not randomized: the direction groups are
// staged left/top -> right/bottom -> diagonals -> a single late arrival,
// so the reveal reads as one intentional composition rather than noise.
const LETTER_ORIGINS: LetterOrigin[] = [
  { originX: -260, originY: -40, rotateFrom: -18, scaleFrom: 0.6, delay: 0.0 }, // P
  { originX: -40, originY: -220, rotateFrom: 14, scaleFrom: 0.65, delay: 0.08 }, // r
  { originX: -230, originY: 60, rotateFrom: -22, scaleFrom: 0.6, delay: 0.16 }, // a
  { originX: 30, originY: -240, rotateFrom: -16, scaleFrom: 0.65, delay: 0.24 }, // g
  { originX: 250, originY: -30, rotateFrom: 20, scaleFrom: 0.6, delay: 0.34 }, // a
  { originX: 40, originY: 230, rotateFrom: -14, scaleFrom: 0.65, delay: 0.42 }, // t
  { originX: 260, originY: 50, rotateFrom: 18, scaleFrom: 0.6, delay: 0.5 }, // i
  { originX: 0, originY: 0, rotateFrom: 0, scaleFrom: 1, delay: 0 }, // (space, unused)
  { originX: -30, originY: 210, rotateFrom: 16, scaleFrom: 0.65, delay: 0.6 }, // P
  { originX: -210, originY: -180, rotateFrom: -25, scaleFrom: 0.55, delay: 0.7 }, // r
  { originX: 220, originY: -190, rotateFrom: 25, scaleFrom: 0.55, delay: 0.8 }, // a
  { originX: -220, originY: 190, rotateFrom: -20, scaleFrom: 0.55, delay: 0.9 }, // b
  { originX: 230, originY: 200, rotateFrom: 22, scaleFrom: 0.55, delay: 1.0 }, // h
  { originX: 0, originY: 250, rotateFrom: 12, scaleFrom: 0.6, delay: 1.15 }, // u
];

const FALLBACK_ORIGIN: LetterOrigin = { originX: 0, originY: 0, rotateFrom: 0, scaleFrom: 1, delay: 0 };
const LAST = LETTER_ORIGINS[LETTER_ORIGINS.length - 1] ?? FALLBACK_ORIGIN;
const FORMATION_MS = Math.round((LAST.delay + LETTER_DURATION) * 1000);
const GLOW_HOLD_MS = 700;
const REDUCED_MOTION_MS = 300;

export function IntroAnimation({ onComplete }: IntroAnimationProps) {
  const reducedMotion = useReducedMotion();
  const [settled, setSettled] = useState(false);

  const letters = useMemo(
    () => NAME.split('').map((char, i) => ({ char, ...(LETTER_ORIGINS[i] ?? FALLBACK_ORIGIN) })),
    [],
  );

  const formationMs = reducedMotion ? REDUCED_MOTION_MS : FORMATION_MS;
  const glowMs = reducedMotion ? REDUCED_MOTION_MS : GLOW_HOLD_MS;

  useEffect(() => {
    const settleTimer = setTimeout(() => setSettled(true), formationMs);
    const completeTimer = setTimeout(() => onComplete(), formationMs + glowMs);
    return () => {
      clearTimeout(settleTimer);
      clearTimeout(completeTimer);
    };
  }, [formationMs, glowMs, onComplete]);

  return (
    <div className="relative flex items-center justify-center px-6">
      {settled && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: [0, 0.5, 0], scale: [0.9, 1.15, 1.05] }}
          transition={{ duration: glowMs / 1000, ease: 'easeOut' }}
          className="pointer-events-none absolute inset-0 -z-10 rounded-full bg-accent/30 blur-3xl"
          aria-hidden="true"
        />
      )}
      <h1
        className="inline-flex items-baseline justify-center whitespace-nowrap text-[clamp(1.5rem,7vw,3.25rem)] font-heading font-semibold tracking-tight text-fg"
        aria-label={NAME}
      >
        <span aria-hidden="true" className="inline-flex items-baseline">
          {letters.map((letter, i) => (
            <AnimatedLetter
              key={i}
              char={letter.char}
              originX={reducedMotion ? 0 : letter.originX}
              originY={reducedMotion ? 0 : letter.originY}
              rotateFrom={reducedMotion ? 0 : letter.rotateFrom}
              scaleFrom={reducedMotion ? 1 : letter.scaleFrom}
              delay={reducedMotion ? 0 : letter.delay}
              duration={reducedMotion ? 0.25 : LETTER_DURATION}
            />
          ))}
        </span>
      </h1>
    </div>
  );
}
