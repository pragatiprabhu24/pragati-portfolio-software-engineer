import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { FloatingTechIcons } from './FloatingTechIcons';

describe('FloatingTechIcons', () => {
  it('renders the requested number of icon chips', () => {
    const { container } = render(<FloatingTechIcons seed="test-seed" count={5} />);
    expect(container.querySelectorAll('.glass-chip')).toHaveLength(5);
  });

  it('renders the same icons for the same seed across mounts', () => {
    const first = render(<FloatingTechIcons seed="stable-seed" count={4} />);
    const firstLabels = Array.from(first.container.querySelectorAll('[data-tech-label]')).map(
      (el) => el.textContent,
    );
    first.unmount();
    const second = render(<FloatingTechIcons seed="stable-seed" count={4} />);
    const secondLabels = Array.from(second.container.querySelectorAll('[data-tech-label]')).map(
      (el) => el.textContent,
    );
    expect(secondLabels).toEqual(firstLabels);
  });
});
