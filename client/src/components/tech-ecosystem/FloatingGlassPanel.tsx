import { motion } from 'framer-motion';
import { generateFloatingLayout, shuffleDeterministic } from './techEcosystemLayout';

const PANEL_LABELS = ['REACT', 'API', 'DATABASE', 'SPRING BOOT', 'AWS', 'CODE', 'DOCKER', 'GIT'];

interface FloatingGlassPanelProps {
  seed: string;
  count?: number;
  /** 'label' (default): small text chips like "REACT"/"API". 'large': a
   *  bigger, blurrier, lower-opacity unlabeled shape — the spec's Layer-3
   *  "occasional larger blurred glass panel" foreground depth accent. */
  size?: 'label' | 'large';
  className?: string;
}

export function FloatingGlassPanel({ seed, count = 2, size = 'label', className }: FloatingGlassPanelProps) {
  const labels = shuffleDeterministic(PANEL_LABELS, `${seed}-panels`).slice(0, count);
  const layout = generateFloatingLayout(`${seed}-panels`, labels.length);

  return (
    <div className={`absolute inset-0 hidden ${size === 'large' ? 'lg:block' : 'md:block'} ${className ?? ''}`}>
      {labels.map((label, i) => {
        const item = layout[i]!;
        const drift =
          item.driftAxis === 'y'
            ? { y: [-item.driftPx, item.driftPx, -item.driftPx] }
            : { x: [-item.driftPx, item.driftPx, -item.driftPx] };

        return (
          <motion.div
            key={label}
            className={
              size === 'large'
                ? 'glass-panel absolute select-none rounded-[2rem] opacity-40 blur-[2px]'
                : 'glass-panel absolute select-none rounded-lg px-3 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.15em] text-fg-muted/50'
            }
            style={{
              top: `${item.topPercent}%`,
              left: `${item.leftPercent}%`,
              ...(size === 'large' ? { width: '10rem', height: '6rem' } : {}),
            }}
            initial={{ scale: 0.85 + item.layer * 0.2 }}
            animate={drift}
            transition={{ duration: item.durationSeconds, delay: item.delaySeconds, repeat: Infinity, ease: 'easeInOut' }}
          >
            {size === 'label' ? label : null}
          </motion.div>
        );
      })}
    </div>
  );
}
