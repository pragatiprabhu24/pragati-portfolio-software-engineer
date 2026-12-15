import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { AnimatedLetter } from '@/components/IntroAnimation/AnimatedLetter';
import { ResumeFileCard } from '@/components/resume/ResumeDownload';

interface HeroIntroProps {
  name: string;
  title: string;
}

const MANIFESTO = ['Code is my tool.', 'Curiosity is my engine.', 'Building is my thing.'];

// Smaller offsets and a shorter total window than the full-screen loading
// intro (client/src/components/IntroAnimation) — this reuses the same
// AnimatedLetter component for visual consistency, but as one step in a
// larger 12-stage hero choreography rather than the whole show.
const NAME_ORIGINS = [
  { originX: -70, originY: -20, rotateFrom: -10, scaleFrom: 0.75, delay: 0.0 },
  { originX: -20, originY: -60, rotateFrom: 8, scaleFrom: 0.8, delay: 0.03 },
  { originX: -60, originY: 20, rotateFrom: -12, scaleFrom: 0.75, delay: 0.06 },
  { originX: 15, originY: -65, rotateFrom: -9, scaleFrom: 0.8, delay: 0.09 },
  { originX: 65, originY: -15, rotateFrom: 11, scaleFrom: 0.75, delay: 0.14 },
  { originX: 20, originY: 60, rotateFrom: -8, scaleFrom: 0.8, delay: 0.17 },
  { originX: 70, originY: 25, rotateFrom: 10, scaleFrom: 0.75, delay: 0.2 },
  { originX: 0, originY: 0, rotateFrom: 0, scaleFrom: 1, delay: 0 },
  { originX: -15, originY: 55, rotateFrom: 9, scaleFrom: 0.8, delay: 0.25 },
  { originX: -55, originY: -50, rotateFrom: -14, scaleFrom: 0.7, delay: 0.28 },
  { originX: 60, originY: -50, rotateFrom: 14, scaleFrom: 0.7, delay: 0.31 },
  { originX: -60, originY: 50, rotateFrom: -11, scaleFrom: 0.7, delay: 0.34 },
  { originX: 65, originY: 55, rotateFrom: 12, scaleFrom: 0.7, delay: 0.37 },
  { originX: 0, originY: 65, rotateFrom: 7, scaleFrom: 0.75, delay: 0.42 },
];

export function HeroIntro({ name, title }: HeroIntroProps) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      {/* "YOU ARE HERE." */}
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-xs font-medium uppercase tracking-[0.35em] text-fg-muted"
      >
        You are here.
      </motion.p>

      {/* Divider that draws from 0 -> 100%. */}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        style={{ originX: 0.5 }}
        className="mx-auto mt-4 h-px w-16 bg-gradient-to-r from-transparent via-accent to-transparent"
      />

      {/* Name — letter convergence, reusing AnimatedLetter. */}
      <h1
        className="mt-8 inline-flex flex-wrap items-baseline justify-center whitespace-nowrap font-heading text-[clamp(2.25rem,7vw,4.5rem)] font-semibold tracking-tight text-transparent"
        style={{ backgroundImage: 'linear-gradient(135deg, rgb(var(--fg)) 30%, rgb(var(--fg) / 0.65))', backgroundClip: 'text', WebkitBackgroundClip: 'text' }}
        aria-label={name}
      >
        <span aria-hidden="true" className="inline-flex items-baseline">
          {name.split('').map((char, i) => (
            <AnimatedLetter
              key={i}
              char={char}
              originX={NAME_ORIGINS[i]?.originX ?? 0}
              originY={NAME_ORIGINS[i]?.originY ?? 0}
              rotateFrom={NAME_ORIGINS[i]?.rotateFrom ?? 0}
              scaleFrom={NAME_ORIGINS[i]?.scaleFrom ?? 1}
              delay={0.55 + (NAME_ORIGINS[i]?.delay ?? 0)}
              duration={0.6}
            />
          ))}
        </span>
      </h1>

      {/* Role. */}
      <motion.p
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 1.15 }}
        className="mt-3 font-mono text-sm uppercase tracking-[0.2em] text-accent"
      >
        {title}
      </motion.p>

      {/* Manifesto. */}
      <div className="mt-8 space-y-1">
        {MANIFESTO.map((line, i) => (
          <motion.p
            key={line}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 1.35 + i * 0.15 }}
            className="text-sm text-fg-muted sm:text-base"
          >
            {line}
          </motion.p>
        ))}
      </div>

      {/* CTAs. */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 1.9 }}
        className="mt-10 flex flex-col items-center gap-6"
      >
        <ResumeFileCard />

        <button
          type="button"
          onClick={() => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })}
          className="group flex flex-col items-center gap-2 text-fg-muted transition-colors hover:text-fg"
          data-cursor="hover"
        >
          <motion.span animate={{ y: [0, 4, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}>
            <ArrowDown size={16} className="transition-transform duration-300 group-hover:translate-y-1" />
          </motion.span>
          <span className="relative text-xs font-medium uppercase tracking-[0.15em] transition-[letter-spacing] duration-300 group-hover:tracking-[0.25em]">
            Explore the person
            <span className="absolute -bottom-1 left-1/2 h-px w-0 -translate-x-1/2 bg-accent shadow-[0_0_8px_rgb(var(--accent)/0.6)] transition-all duration-300 group-hover:w-full" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}
          className="text-xs font-medium uppercase tracking-[0.15em] text-fg-muted/70 transition-colors hover:text-fg-muted"
          data-cursor="hover"
        >
          View projects
        </button>
      </motion.div>
    </div>
  );
}
