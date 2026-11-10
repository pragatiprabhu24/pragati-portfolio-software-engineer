import { motion } from 'framer-motion';

const TITLE_WORDS = ['MY', 'LEARNING', 'JOURNEY'];

export function EducationHeading() {
  return (
    <div className="mx-auto max-w-2xl px-6 text-center">
      <motion.span
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.5 }}
        className="font-mono text-xs uppercase tracking-[0.3em] text-accent/80"
      >
        04 / education
      </motion.span>

      <h2 className="mt-4 flex flex-wrap justify-center gap-x-3 font-heading text-4xl font-bold uppercase tracking-tight text-fg sm:text-5xl">
        {TITLE_WORDS.map((word, i) => (
          <motion.span
            key={word}
            initial={{ opacity: 0, y: 30, filter: 'blur(8px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.6, delay: 0.1 + i * 0.12, ease: [0.16, 1, 0.3, 1] }}
          >
            {word}
          </motion.span>
        ))}
      </h2>

      <motion.p
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.6, delay: 0.55 }}
        className="mt-4 text-base text-fg-muted sm:text-lg"
      >
        Every stage built a stronger foundation for the developer I am today.
      </motion.p>
    </div>
  );
}
