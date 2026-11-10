import { motion } from 'framer-motion';

const TITLE = 'MY TECH UNIVERSE';

export function TechUniverseHeading() {
  return (
    <div className="mx-auto max-w-2xl px-6 text-center">
      <motion.span
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.5 }}
        className="font-mono text-xs uppercase tracking-[0.3em] text-accent/80"
      >
        // skills
      </motion.span>

      <h2 className="mt-4 flex flex-wrap justify-center font-heading text-4xl font-bold uppercase tracking-tight text-fg sm:text-5xl">
        {TITLE.split('').map((char, i) => (
          <motion.span
            key={i}
            style={{ whiteSpace: 'pre' }}
            initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.5, delay: 0.1 + i * 0.02, ease: [0.16, 1, 0.3, 1] }}
          >
            {char}
          </motion.span>
        ))}
      </h2>

      <motion.p
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.6, delay: 0.7 }}
        className="mt-4 text-base text-fg-muted sm:text-lg"
      >
        Technologies I use to turn ideas into scalable digital experiences.
      </motion.p>
    </div>
  );
}
