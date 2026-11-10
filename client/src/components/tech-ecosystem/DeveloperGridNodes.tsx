import { motion } from 'framer-motion';
import { generateFloatingLayout } from './techEcosystemLayout';

interface DeveloperGridNodesProps {
  seed: string;
  count?: number;
  className?: string;
}

// Mirrors DeveloperDnaGraph's existing particle-line SVG technique (motion.circle
// + <line>, viewBox 0-100 == percentage coordinates) so scroll never causes a
// re-render and reduced-motion is honored automatically via MotionConfig.
export function DeveloperGridNodes({ seed, count = 5, className }: DeveloperGridNodesProps) {
  const nodes = generateFloatingLayout(`${seed}-nodes`, count);

  return (
    <svg
      className={`absolute inset-0 h-full w-full ${className ?? ''}`}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {nodes.slice(1).map((node, i) => {
        const prevNode = nodes[i];
        if (!prevNode) return null;
        return (
          <line
            key={`line-${i}`}
            x1={prevNode.leftPercent}
            y1={prevNode.topPercent}
            x2={node.leftPercent}
            y2={node.topPercent}
            stroke="rgb(var(--accent) / 0.08)"
            strokeWidth={0.15}
          />
        );
      })}
      {nodes.map((node, i) => (
        <motion.circle
          key={`node-${i}`}
          cx={node.leftPercent}
          cy={node.topPercent}
          r={0.5}
          fill="rgb(var(--accent) / 0.5)"
          animate={{ opacity: [0.15, 0.6, 0.15] }}
          transition={{ duration: node.durationSeconds, delay: node.delaySeconds, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </svg>
  );
}
