import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { TechConnections } from './TechConnections';
import type { FloatingLayoutItem } from './techEcosystemLayout';

function item(topPercent: number, leftPercent: number): FloatingLayoutItem {
  return {
    topPercent,
    leftPercent,
    layer: 0.5,
    scale: 1,
    blurPx: 0,
    durationSeconds: 10,
    delaySeconds: 0,
    driftAxis: 'y',
    driftPx: 10,
    rotateDeg: 0,
  };
}

describe('TechConnections', () => {
  it('renders one line and one traveling pulse per link, up to linkCount', () => {
    const positions = [item(10, 10), item(50, 50), item(80, 20)];
    const { container } = render(<TechConnections positions={positions} linkCount={2} />);
    expect(container.querySelectorAll('line')).toHaveLength(2);
    expect(container.querySelectorAll('circle')).toHaveLength(2);
  });

  it('renders nothing for fewer than 2 positions', () => {
    const { container } = render(<TechConnections positions={[item(10, 10)]} />);
    expect(container.querySelector('svg')).toBeNull();
  });
});
