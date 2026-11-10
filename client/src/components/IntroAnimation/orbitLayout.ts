export interface OrbitPoint {
  /** Offset from center, as a percentage of the container's own box (add 50 for an absolute `left`/`top` percentage). */
  xPercent: number;
  yPercent: number;
  angleDeg: number;
}

// Evenly distributes `count` points around a circle of the given radius,
// starting from the top (12 o'clock) and going clockwise — so the first
// icon always lands straight above the photo regardless of count, keeping
// the composition deliberate rather than randomly spun.
export function computeOrbitPositions(count: number, radiusPercent: number): OrbitPoint[] {
  if (count <= 0) return [];
  return Array.from({ length: count }, (_, i) => {
    const angleDeg = (360 / count) * i - 90;
    const angleRad = (angleDeg * Math.PI) / 180;
    return {
      xPercent: Math.cos(angleRad) * radiusPercent,
      yPercent: Math.sin(angleRad) * radiusPercent,
      angleDeg,
    };
  });
}
