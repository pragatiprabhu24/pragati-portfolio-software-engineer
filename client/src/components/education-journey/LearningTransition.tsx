import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';

const BRIDGE_STAGES = ['Computer Science', 'Programming', 'Problem Solving', 'Software Engineering', 'Full Stack Development'];

export function LearningTransition() {
  return (
    <div className="mx-auto max-w-md px-6 text-center">
      <motion.p
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.6 }}
        className="font-mono text-xs uppercase tracking-[0.25em] text-fg-muted"
      >
        What I Learned
      </motion.p>

      <div className="mt-6 flex flex-col items-center gap-3">
        {BRIDGE_STAGES.map((stage, i) => (
          <motion.div
            key={stage}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.5, delay: i * 0.12 }}
            className="flex flex-col items-center gap-3"
          >
            <span
              className={`rounded-full border px-4 py-1.5 text-sm ${
                i === BRIDGE_STAGES.length - 1
                  ? 'border-accent bg-accent/10 font-semibold text-accent'
                  : 'border-border text-fg-muted'
              }`}
            >
              {stage}
            </span>
            {i < BRIDGE_STAGES.length - 1 && <ArrowDown size={14} className="text-accent/40" aria-hidden="true" />}
          </motion.div>
        ))}
      </div>

      <motion.p
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.6, delay: BRIDGE_STAGES.length * 0.12 + 0.1 }}
        className="mt-6 font-mono text-xs uppercase tracking-[0.25em] text-accent"
      >
        What I Build
      </motion.p>
    </div>
  );
}
