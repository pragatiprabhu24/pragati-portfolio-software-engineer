import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProfilePhotoReveal } from './ProfilePhotoReveal';

describe('ProfilePhotoReveal', () => {
  it('renders a monogram placeholder and the initializing status when no image is provided', () => {
    render(<ProfilePhotoReveal name="Pragati Prabhu" imageUrl={null} reducedMotion={false} />);
    expect(screen.getByText('PP')).toBeInTheDocument();
    expect(screen.getByText('INITIALIZING...')).toBeInTheDocument();
  });

  it('renders the glass frame without crashing when reduced motion is on', () => {
    const { container } = render(<ProfilePhotoReveal name="Pragati Prabhu" imageUrl={null} reducedMotion={true} />);
    expect(container.querySelector('.glass-panel')).not.toBeNull();
  });
});
