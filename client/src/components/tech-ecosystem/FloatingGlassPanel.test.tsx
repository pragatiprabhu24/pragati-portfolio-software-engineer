import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { FloatingGlassPanel } from './FloatingGlassPanel';

describe('FloatingGlassPanel', () => {
  it('renders the requested number of glass label panels', () => {
    const { container } = render(<FloatingGlassPanel seed="test" count={3} />);
    expect(container.querySelectorAll('.glass-panel')).toHaveLength(3);
  });

  it('renders a large, unlabeled foreground shape when size="large"', () => {
    const { container } = render(<FloatingGlassPanel seed="test" count={1} size="large" />);
    const panel = container.querySelector('.glass-panel');
    expect(panel).not.toBeNull();
    expect(panel?.textContent).toBe('');
  });
});
