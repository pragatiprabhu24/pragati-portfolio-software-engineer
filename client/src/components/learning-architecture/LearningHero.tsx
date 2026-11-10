import { motion } from 'framer-motion';
import { LEARNING_LOOP_WORDS } from './coursesData';

export function LearningHero() {
  return (
    <div className="mx-auto max-w-2xl px-6 text-center">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.5 }}
        className="flex items-center justify-center gap-2 font-mono text-xs uppercase tracking-[0.3em] text-accent/80"
      >
        <span className="relative flex h-1.5 w-1.5">
          <motion.span
            className="absolute inline-flex h-full w-full rounded-full bg-accent"
            animate={{ scale: [1, 2.4], opacity: [0.7, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
          />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
        </span>
        Continuously Learning
      </motion.div>

      <motion.h2
        initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
        whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="mt-4 font-heading text-4xl font-bold tracking-tight text-fg sm:text-5xl"
      >
        Courses &amp; Certifications
      </motion.h2>

      <motion.p
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="mt-4 text-base text-fg-muted sm:text-lg"
      >
        Turning curiosity into practical engineering skills.
      </motion.p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 font-mono text-sm text-fg-muted">
        {LEARNING_LOOP_WORDS.map((word, i) => (
          <motion.span
            key={word}
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.4, delay: 0.5 + i * 0.12 }}
            className="flex items-center gap-2"
          >
            <span className={i === LEARNING_LOOP_WORDS.length - 1 ? 'text-accent' : undefined}>{word}</span>
            {i < LEARNING_LOOP_WORDS.length - 1 && <span className="text-accent/40">→</span>}
          </motion.span>
        ))}
      </div>
    </div>
  );
}
