import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';

const STAGES = ['Education', 'Knowledge', 'Skills', 'Projects', 'Developer'];

export function SkillsConnection() {
  return (
    <div className="mx-auto flex max-w-xs flex-col items-center gap-2 px-6 text-center">
      {STAGES.map((stage, i) => (
        <motion.div
          key={stage}
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.5, delay: i * 0.15 }}
          className="flex flex-col items-center gap-2"
        >
          <span className={`text-sm ${i === STAGES.length - 1 ? 'font-semibold text-accent' : 'text-fg-muted'}`}>
            {stage}
          </span>
          {i < STAGES.length - 1 && <ArrowDown size={12} className="text-accent/30" aria-hidden="true" />}
        </motion.div>
      ))}
    </div>
  );
}
