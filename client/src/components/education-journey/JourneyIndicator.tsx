import { motion, useTransform, type MotionValue } from 'framer-motion';
import { VIEWBOX_WIDTH, type PathGeometry } from './educationLayout';

interface JourneyIndicatorProps {
  geometry: PathGeometry;
  progress: MotionValue<number>;
  reducedMotion: boolean;
}

// Approximates the indicator's position by linearly interpolating between
// the two nearest milestone points — a close-enough stand-in for the true
// bezier curve position, cheap to compute per frame via useTransform.
function interpolate(points: PathGeometry['points'], fractionalIndex: number, axis: 'x' | 'y'): number {
  if (points.length === 0) return 0;
  const lowerIndex = Math.max(0, Math.min(points.length - 1, Math.floor(fractionalIndex)));
  const upperIndex = Math.min(points.length - 1, lowerIndex + 1);
  const lower = points[lowerIndex]!;
  const upper = points[upperIndex]!;
  const t = fractionalIndex - lowerIndex;
  return lower[axis] + (upper[axis] - lower[axis]) * t;
}

export function JourneyIndicator({ geometry, progress, reducedMotion }: JourneyIndicatorProps) {
  const fractionalIndex = useTransform(progress, [0, 1], [0, Math.max(0, geometry.points.length - 1)]);
  const xUnits = useTransform(fractionalIndex, (v) => interpolate(geometry.points, v, 'x'));
  const yUnits = useTransform(fractionalIndex, (v) => interpolate(geometry.points, v, 'y'));
  const left = useTransform(xUnits, (v) => `${(v / VIEWBOX_WIDTH) * 100}%`);
  const top = useTransform(yUnits, (v) => `${(v / geometry.viewBoxHeight) * 100}%`);

  if (reducedMotion || geometry.points.length === 0) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ left, top }}
      className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
    >
      <span className="absolute inset-0 -m-3 rounded-full bg-accent/25 blur-md" />
      <span className="relative block h-3 w-3 rounded-full bg-accent shadow-[0_0_16px_rgb(var(--accent)/0.9)]" />
    </motion.div>
  );
}
