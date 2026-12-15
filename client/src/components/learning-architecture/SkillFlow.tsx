import { Fragment, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { SKILL_FLOW_STAGES } from './coursesData';

export function SkillFlow() {
  const [activeId, setActiveId] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-3xl px-6">
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.5 }}
        className="text-center font-mono text-xs uppercase tracking-[0.25em] text-accent/80"
      >
        From Learning to Code
      </motion.p>

      <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-between sm:gap-2">
        {SKILL_FLOW_STAGES.map((stage, i) => (
          <Fragment key={stage.id}>
            <div className="relative">
              <button
                type="button"
                onClick={() => setActiveId((prev) => (prev === stage.id ? null : stage.id))}
                onMouseEnter={() => setActiveId(stage.id)}
                onMouseLeave={() => setActiveId((prev) => (prev === stage.id ? null : prev))}
                data-cursor="hover"
                aria-expanded={activeId === stage.id}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  activeId === stage.id ? 'border-accent bg-accent/10 text-accent' : 'border-border text-fg-muted hover:border-accent/40'
                }`}
              >
                {stage.label}
              </button>

              <AnimatePresence>
                {activeId === stage.id && (
                  // Centering offset lives on this plain wrapper — Framer's
                  // own y/scale animation on the inner element would
                  // otherwise silently replace a Tailwind translate class
                  // placed on the same node.
                  <div className="absolute left-1/2 top-full z-20 mt-2 w-44 -translate-x-1/2">
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="rounded-lg border border-accent/25 bg-bg-surface/95 px-3 py-2 text-center text-xs text-fg-muted shadow-xl backdrop-blur-md"
                    >
                      {stage.description}
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>
            </div>

            {i < SKILL_FLOW_STAGES.length - 1 && (
              <ArrowRight size={14} className="rotate-90 shrink-0 text-accent/30 sm:rotate-0" aria-hidden="true" />
            )}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
