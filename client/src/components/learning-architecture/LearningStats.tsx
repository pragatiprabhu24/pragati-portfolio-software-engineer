import { motion } from 'framer-motion';
import { useCountUp } from './useCountUp';
import { COURSES } from './coursesData';

function StatTile({ value, label, delay }: { value: number; label: string; delay: number }) {
  const ref = useCountUp(value);
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ duration: 0.5, delay }}
      className="rounded-2xl border border-accent/15 bg-bg-surface/50 px-6 py-5 text-center"
    >
      <span ref={ref} className="block font-heading text-3xl font-bold text-accent">
        0
      </span>
      <span className="mt-1 block text-xs uppercase tracking-[0.15em] text-fg-muted">{label}</span>
    </motion.div>
  );
}

export function LearningStats() {
  const frontendCount = COURSES.filter((c) => c.category === 'frontend').length;
  const backendCount = COURSES.filter((c) => c.category === 'backend').length;

  return (
    <div className="mx-auto grid max-w-3xl grid-cols-2 gap-4 px-6 sm:grid-cols-4">
      <StatTile value={COURSES.length} label="Courses" delay={0} />
      <StatTile value={frontendCount} label="Frontend" delay={0.08} />
      <StatTile value={backendCount} label="Backend" delay={0.16} />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.5, delay: 0.24 }}
        className="rounded-2xl border border-accent/15 bg-bg-surface/50 px-6 py-5 text-center"
      >
        <span className="block font-heading text-3xl font-bold text-accent">∞</span>
        <span className="mt-1 block text-xs uppercase tracking-[0.15em] text-fg-muted">Curiosity</span>
      </motion.div>
    </div>
  );
}
