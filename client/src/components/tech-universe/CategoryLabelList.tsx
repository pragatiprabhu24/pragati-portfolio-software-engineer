import { motion } from 'framer-motion';
import type { OrbitRingConfig } from './techUniverseLayout';

interface CategoryLabelListProps {
  rings: OrbitRingConfig[];
}

export function CategoryLabelList({ rings }: CategoryLabelListProps) {
  return (
    <div className="absolute bottom-4 left-4 z-10 hidden flex-col gap-2 sm:flex lg:bottom-8 lg:left-8">
      {rings.map((ring, i) => (
        <motion.div
          key={ring.category}
          initial={{ opacity: 0, x: -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, delay: 0.4 + i * 0.1 }}
          className="flex items-center gap-2 font-mono text-[0.65rem] uppercase tracking-[0.15em] text-fg-muted/70"
        >
          <span className="h-px w-4 bg-accent/40" aria-hidden="true" />
          {ring.label}
        </motion.div>
      ))}
    </div>
  );
}
