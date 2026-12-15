import { motion } from 'framer-motion';

export function ProjectsIntro() {
  return (
    <div className="mx-auto max-w-2xl px-6 text-center">
      <motion.span
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.5 }}
        className="font-mono text-xs uppercase tracking-[0.3em] text-accent/80"
      >
        // projects
      </motion.span>
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="mt-4 font-heading text-4xl font-bold uppercase tracking-tight text-fg sm:text-5xl"
      >
        Things I&apos;ve Built
      </motion.h2>
      <motion.p
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="mt-4 text-base text-fg-muted sm:text-lg"
      >
        Everything I've shipped, at a glance — open any project for the full case study.
      </motion.p>
    </div>
  );
}
