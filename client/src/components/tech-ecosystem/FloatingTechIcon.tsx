import { motion } from 'framer-motion';
import { GlassTechCard } from './GlassTechCard';
import type { TechEcosystemIcon } from './techEcosystemIcons';
import type { FloatingLayoutItem } from './techEcosystemLayout';

interface FloatingTechIconProps {
  tech: TechEcosystemIcon;
  item: FloatingLayoutItem;
}

// Three discrete depth tiers (rather than continuous inline opacity) so a
// descendant's hover-brighten class can simply win in the cascade — an
// ancestor `opacity` style would multiply through and make hover brightening
// invisible, so the "faint by default, clear on hover" contrast lives
// entirely in color/background alpha classes instead.
function depthTone(layer: number): { icon: string; chip: string } {
  if (layer < 0.34) return { icon: 'text-fg-muted/25', chip: 'bg-bg-surface/[0.06]' };
  if (layer < 0.67) return { icon: 'text-fg-muted/40', chip: 'bg-bg-surface/[0.1]' };
  return { icon: 'text-fg-muted/55', chip: 'bg-bg-surface/[0.14]' };
}

export function FloatingTechIcon({ tech, item }: FloatingTechIconProps) {
  const tone = depthTone(item.layer);
  const drift =
    item.driftAxis === 'y'
      ? { y: [-item.driftPx, item.driftPx, -item.driftPx] }
      : { x: [-item.driftPx, item.driftPx, -item.driftPx] };

  return (
    <motion.div
      className="group/tech pointer-events-auto absolute"
      style={{ top: `${item.topPercent}%`, left: `${item.leftPercent}%` }}
      initial={{ scale: item.scale, rotate: 0 }}
      animate={{ ...drift, rotate: [-item.rotateDeg, item.rotateDeg, -item.rotateDeg] }}
      transition={{ duration: item.durationSeconds, delay: item.delaySeconds, repeat: Infinity, ease: 'easeInOut' }}
    >
      <GlassTechCard
        className={`h-9 w-9 ${tone.chip} ${tone.icon} transition-all duration-300 group-hover/tech:border-accent/40 group-hover/tech:text-accent group-hover/tech:shadow-[0_0_16px_rgb(var(--accent)/0.35)] sm:h-10 sm:w-10`}
        style={item.blurPx ? { filter: `blur(${item.blurPx}px)` } : undefined}
      >
        <tech.Icon size={16} aria-hidden="true" />
      </GlassTechCard>
      <span
        data-tech-label
        className="pointer-events-none absolute left-1/2 top-full z-10 mt-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-bg-surface/90 px-2 py-1 font-mono text-[0.6rem] uppercase tracking-wide text-fg-muted opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover/tech:opacity-100"
      >
        {tech.label}
      </span>
    </motion.div>
  );
}
