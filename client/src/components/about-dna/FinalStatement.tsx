import { motion } from 'framer-motion';

const LINES = ["I'm not defined by", 'the technologies I know.'];
const EMPHASIS_LINES = ["I'm defined by how quickly", "I can learn what I don't."];

export function FinalStatement() {
  return (
    <div className="mx-auto max-w-3xl text-center">
      {LINES.map((line, i) => (
        <motion.p
          key={line}
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.6, delay: i * 0.2 }}
          className="font-heading text-2xl font-semibold uppercase leading-snug tracking-tight text-fg-muted sm:text-3xl md:text-4xl"
        >
          {line}
        </motion.p>
      ))}

      <div className="mt-4">
        {EMPHASIS_LINES.map((line, i) => (
          <motion.p
            key={line}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.6, delay: 0.5 + i * 0.2 }}
            style={{ textShadow: '0 0 20px rgb(var(--accent) / 0.5)' }}
            className="font-heading text-2xl font-semibold uppercase leading-snug tracking-tight text-accent sm:text-3xl md:text-4xl"
          >
            {line}
          </motion.p>
        ))}
      </div>

      <motion.span
        aria-hidden="true"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ delay: 1 }}
        className="mt-6 inline-block h-6 w-[3px] animate-pulse bg-accent"
      />
    </div>
  );
}
