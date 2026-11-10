import { describe, it, expect } from 'vitest';
import { computeOrbitPositions } from './orbitLayout';

describe('computeOrbitPositions', () => {
  it('returns exactly `count` points', () => {
    expect(computeOrbitPositions(6, 60)).toHaveLength(6);
  });

  it('returns an empty array for a zero or negative count', () => {
    expect(computeOrbitPositions(0, 60)).toEqual([]);
    expect(computeOrbitPositions(-2, 60)).toEqual([]);
  });

  it('starts the first point at the top of the circle', () => {
    const [first] = computeOrbitPositions(4, 50);
    expect(first!.xPercent).toBeCloseTo(0, 5);
    expect(first!.yPercent).toBeCloseTo(-50, 5);
  });

  it('spaces points evenly around the circle', () => {
    const points = computeOrbitPositions(4, 50);
    expect(points.map((p) => p.angleDeg)).toEqual([-90, 0, 90, 180]);
  });

  it('keeps every point at the same distance from center (the given radius)', () => {
    for (const point of computeOrbitPositions(7, 40)) {
      const distance = Math.hypot(point.xPercent, point.yPercent);
      expect(distance).toBeCloseTo(40, 5);
    }
  });
});
