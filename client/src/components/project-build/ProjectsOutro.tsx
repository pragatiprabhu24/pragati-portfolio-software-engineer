import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { useMagnetic } from '@/animations/useMagnetic';

export function ProjectsOutro() {
  const ctaRef = useMagnetic<HTMLAnchorElement>(20);

  return (
    <div className="mx-auto max-w-xl px-6 text-center">
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.6 }}
        className="font-mono text-sm text-fg-muted"
      >
        $ git log --oneline -1
      </motion.p>
      <motion.h3
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="mt-3 font-heading text-3xl font-bold tracking-tight text-fg sm:text-4xl"
      >
        Building doesn't stop here.
      </motion.h3>
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="mt-8"
      >
        <a
          ref={ctaRef}
          href="#contact"
          data-cursor="hover"
          className="inline-flex items-center gap-2 rounded-full border border-accent bg-accent/10 px-6 py-3 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-bg"
        >
          Let's build something together
          <ArrowDown size={16} />
        </a>
      </motion.div>
    </div>
  );
}
