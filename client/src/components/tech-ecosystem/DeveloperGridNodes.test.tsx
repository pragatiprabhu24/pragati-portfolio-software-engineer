import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { DeveloperGridNodes } from './DeveloperGridNodes';

describe('DeveloperGridNodes', () => {
  it('renders one glowing node per requested count, connected by lines', () => {
    const { container } = render(<DeveloperGridNodes seed="test" count={4} />);
    expect(container.querySelectorAll('circle')).toHaveLength(4);
    expect(container.querySelectorAll('line')).toHaveLength(3);
  });
});
