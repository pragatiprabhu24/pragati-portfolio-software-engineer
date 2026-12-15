import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SystemStatusRail } from './SystemStatusRail';

describe('SystemStatusRail', () => {
  it('renders a percentage readout starting at 0%', () => {
    render(<SystemStatusRail />);
    expect(screen.getAllByText('0%').length).toBeGreaterThan(0);
  });

  it('no longer renders the desktop System Status card', () => {
    render(<SystemStatusRail />);
    expect(screen.queryByText('System Status')).toBeNull();
    expect(screen.queryByText('Build')).toBeNull();
  });
});
