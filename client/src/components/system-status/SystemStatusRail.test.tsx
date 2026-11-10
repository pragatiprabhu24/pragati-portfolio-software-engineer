import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SystemStatusRail } from './SystemStatusRail';
import { NAV_ITEMS } from '@/config/nav';

describe('SystemStatusRail', () => {
  it('renders every nav section label at least once', () => {
    render(<SystemStatusRail />);
    for (const item of NAV_ITEMS) {
      expect(screen.getAllByText(item.label).length).toBeGreaterThan(0);
    }
  });

  it('renders a percentage readout starting at 0%', () => {
    render(<SystemStatusRail />);
    expect(screen.getAllByText('0%').length).toBeGreaterThan(0);
  });

  it('renders a BUILD label next to the percentage', () => {
    render(<SystemStatusRail />);
    expect(screen.getAllByText('Build').length).toBeGreaterThan(0);
  });
});
