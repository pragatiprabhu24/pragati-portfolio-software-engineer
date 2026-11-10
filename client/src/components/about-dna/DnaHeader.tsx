import { motion } from 'framer-motion';

const INTRO =
  "I'm Pragati, a full-stack developer who enjoys turning unfamiliar technologies and complex problems into practical, scalable solutions.";

export function DnaHeader() {
  const words = INTRO.split(' ');

  return (
    <div className="mx-auto max-w-3xl text-center">
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.5 }}
        className="text-xs font-medium uppercase tracking-[0.35em] text-fg-muted"
      >
        About the developer
      </motion.p>

      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="mt-6 font-heading text-3xl font-semibold uppercase leading-[1.15] tracking-tight text-fg sm:text-4xl md:text-5xl"
      >
        I don&apos;t just write code.
        <br />
        I learn how to build better.
        <span aria-hidden="true" className="ml-1 inline-block h-[0.85em] w-[3px] animate-pulse bg-accent align-middle" />
      </motion.h2>

      <p className="mx-auto mt-8 max-w-2xl text-base leading-relaxed text-fg-muted sm:text-lg">
        {words.map((word, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.35, delay: 0.5 + i * 0.025 }}
            className="inline-block"
          >
            {word}
            {i < words.length - 1 ? ' ' : ''}
          </motion.span>
        ))}
      </p>
    </div>
  );
}
