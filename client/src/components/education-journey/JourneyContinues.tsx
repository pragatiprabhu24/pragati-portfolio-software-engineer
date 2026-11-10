import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';

export function JourneyContinues() {
  return (
    <div className="mx-auto max-w-md px-6 text-center">
      <motion.p
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.6 }}
        className="font-heading text-2xl font-bold uppercase tracking-tight text-fg sm:text-3xl"
      >
        The journey continues...
      </motion.p>

      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="mt-4 flex justify-center"
      >
        <motion.div animate={{ y: [0, 6, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}>
          <ArrowDown size={20} className="text-accent" aria-hidden="true" />
        </motion.div>
      </motion.div>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.6, delay: 0.5 }}
        className="mt-2 text-sm italic text-fg-muted"
      >
        Learning never stops.
      </motion.p>
    </div>
  );
}
