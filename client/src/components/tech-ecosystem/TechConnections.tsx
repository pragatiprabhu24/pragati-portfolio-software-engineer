import { motion } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { FloatingLayoutItem } from './techEcosystemLayout';

interface TechConnectionsProps {
  positions: FloatingLayoutItem[];
  linkCount?: number;
  className?: string;
}

// Abstract, non-literal connections between a couple of a section's own
// floating tech icons — deliberately reuses the exact same `positions` array
// FloatingTechIcons already computed (same seed/count), so lines always land
// on real icon positions rather than a second, independently-randomized set
// of points. Hidden below `md` to keep the smallest viewports uncluttered.
export function TechConnections({ positions, linkCount = 2, className }: TechConnectionsProps) {
  const reducedMotion = useReducedMotion();
  if (positions.length < 2) return null;
  const count = Math.min(linkCount, positions.length - 1);
  const links = Array.from({ length: count }, (_, i) => ({
    from: positions[i]!,
    to: positions[i + 1]!,
  }));

  return (
    <svg
      className={`absolute inset-0 hidden h-full w-full md:block ${className ?? ''}`}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {links.map((link, i) => (
        <line
          key={`link-${i}`}
          x1={link.from.leftPercent}
          y1={link.from.topPercent}
          x2={link.to.leftPercent}
          y2={link.to.topPercent}
          stroke="rgb(var(--accent) / 0.1)"
          strokeWidth={0.12}
        />
      ))}
      {links.map((link, i) =>
        reducedMotion ? (
          <circle
            key={`pulse-${i}`}
            cx={(link.from.leftPercent + link.to.leftPercent) / 2}
            cy={(link.from.topPercent + link.to.topPercent) / 2}
            r={0.6}
            fill="rgb(var(--accent) / 0.6)"
          />
        ) : (
          <motion.circle
            key={`pulse-${i}`}
            r={0.6}
            fill="rgb(var(--accent) / 0.9)"
            animate={{
              cx: [link.from.leftPercent, link.to.leftPercent],
              cy: [link.from.topPercent, link.to.topPercent],
              opacity: [0, 1, 1, 0],
            }}
            transition={{ duration: 4 + i * 1.5, repeat: Infinity, ease: 'easeInOut', delay: i * 1.2, repeatDelay: 3 }}
          />
        ),
      )}
    </svg>
  );
}
