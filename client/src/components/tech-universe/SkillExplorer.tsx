import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getSkillIcon, LEVEL_LABELS, LEVEL_SEGMENTS } from './skillIcon';
import type { Skill } from '@/types';

interface SkillExplorerProps {
  skills: Skill[];
}

export function SkillExplorer({ skills }: SkillExplorerProps) {
  const [selectedId, setSelectedId] = useState<number | null>(skills[0]?.id ?? null);
  const selected = skills.find((s) => s.id === selectedId) ?? null;

  return (
    <div className="mx-auto max-w-3xl px-6">
      <motion.h3
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.5 }}
        className="text-center font-heading text-2xl font-bold tracking-tight text-fg"
      >
        Explore My Stack
      </motion.h3>

      <div className="mt-6 flex flex-wrap justify-center gap-2" role="listbox" aria-label="Technologies">
        {skills.map((skill) => {
          const { Icon, color } = getSkillIcon(skill);
          const isSelected = skill.id === selectedId;
          return (
            <button
              key={skill.id}
              type="button"
              role="option"
              aria-selected={isSelected}
              onClick={() => setSelectedId(skill.id)}
              data-cursor="hover"
              className={`flex items-center gap-1.5 rounded-full border px-4 py-2 font-mono text-xs transition-colors ${
                isSelected
                  ? 'border-accent bg-accent/15 text-accent'
                  : 'border-border text-fg-muted hover:border-accent/40 hover:text-fg'
              }`}
            >
              <Icon size={13} color={color} aria-hidden="true" />
              {skill.name}
            </button>
          );
        })}
      </div>

      <div className="mt-6 min-h-[9rem]">
        <AnimatePresence mode="wait">
          {selected && (
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-2xl border border-accent/15 bg-bg-surface/60 p-6 backdrop-blur-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-heading text-lg font-semibold text-fg">{selected.name}</p>
                  <p className="text-xs uppercase tracking-[0.15em] text-accent/80">{selected.category}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex gap-1" aria-hidden="true">
                    {[1, 2, 3].map((segment) => (
                      <span
                        key={segment}
                        className={`h-1.5 w-6 rounded-full ${
                          segment <= LEVEL_SEGMENTS[selected.level] ? 'bg-accent' : 'bg-fg-muted/20'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-fg-muted">{LEVEL_LABELS[selected.level]}</span>
                </div>
              </div>
              <p className="mt-3 text-xs italic text-fg-muted/60">Self-assessed proficiency, not a formal certification.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
