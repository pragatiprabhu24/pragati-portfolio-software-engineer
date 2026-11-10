import { motion } from 'framer-motion';

export function JourneyHeader() {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="font-heading text-4xl font-bold uppercase tracking-tight text-fg sm:text-5xl"
      >
        Experience
      </motion.h2>
      <motion.p
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15 }}
        className="mt-4 text-base text-fg-muted sm:text-lg"
      >
        Turning years of curiosity into real-world engineering.
      </motion.p>
    </div>
  );
}
