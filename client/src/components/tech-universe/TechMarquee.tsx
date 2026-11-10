import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { Skill } from '@/types';

interface TechMarqueeProps {
  skills: Skill[];
}

export function TechMarquee({ skills }: TechMarqueeProps) {
  const reducedMotion = useReducedMotion();
  const names = skills.map((s) => s.name);
  const durationSeconds = Math.max(20, names.length * 2.2);

  if (names.length === 0) return null;

  if (reducedMotion) {
    return (
      <div className="flex flex-wrap justify-center gap-x-6 gap-y-3 border-y border-border/60 px-6 py-6 font-mono text-sm text-fg-muted">
        {names.map((name, i) => (
          <span key={i}>{name}</span>
        ))}
      </div>
    );
  }

  return (
    <div className="overflow-hidden border-y border-border/60 py-6" aria-hidden="true">
      <div
        className="flex w-max animate-marquee gap-6 hover:[animation-play-state:paused]"
        style={{ animationDuration: `${durationSeconds}s` }}
      >
        {[...names, ...names].map((name, i) => (
          <span key={i} className="flex items-center gap-6 whitespace-nowrap font-mono text-sm text-fg-muted">
            {name}
            <span className="text-accent/50">→</span>
          </span>
        ))}
      </div>
    </div>
  );
}
