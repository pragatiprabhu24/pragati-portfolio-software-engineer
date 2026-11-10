import { motion, type MotionValue } from 'framer-motion';
import { VIEWBOX_WIDTH, type PathGeometry } from './educationLayout';

interface TimelinePathProps {
  geometry: PathGeometry;
  progress: MotionValue<number>;
  reducedMotion: boolean;
}

export function TimelinePath({ geometry, progress, reducedMotion }: TimelinePathProps) {
  return (
    <svg
      aria-hidden="true"
      className="absolute inset-0 h-full w-full overflow-visible"
      viewBox={`0 0 ${VIEWBOX_WIDTH} ${geometry.viewBoxHeight}`}
      preserveAspectRatio="none"
      fill="none"
    >
      {/* Faint base path — always fully visible so the route reads even
          without animation (reduced motion, or before the draw-in plays). */}
      <path d={geometry.pathData} stroke="rgb(var(--fg) / 0.08)" strokeWidth={2} vectorEffect="non-scaling-stroke" />

      {/* Glowing progressive draw, scroll-linked. */}
      <motion.path
        d={geometry.pathData}
        stroke="rgb(var(--accent))"
        strokeWidth={2}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        style={{
          pathLength: reducedMotion ? 1 : progress,
          filter: 'drop-shadow(0 0 6px rgb(var(--accent) / 0.6))',
        }}
      />
    </svg>
  );
}
