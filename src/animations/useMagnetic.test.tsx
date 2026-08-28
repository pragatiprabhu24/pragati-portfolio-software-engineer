import { describe, it, expect, vi, afterEach } from 'vitest';
import { render } from '@testing-library/react';
import { useMagnetic } from './useMagnetic';

function TestButton() {
  const ref = useMagnetic<HTMLButtonElement>();
  return <button ref={ref}>Test</button>;
}

/**
 * React 18's root event delegation eagerly attaches its own native
 * "pointermove" listeners to elements in the tree on every mount (unrelated
 * to this hook), so a spy scoped only by event type sees that baseline noise
 * regardless of what useMagnetic does. We isolate this hook's own listener
 * by also checking `spy.mock.contexts` (the `this` the listener was attached
 * to) against the actual rendered node, not just the event type.
 */
function pointerMoveCallsOn(spy: ReturnType<typeof vi.spyOn>, node: EventTarget) {
  return spy.mock.calls.filter((call, i) => spy.mock.contexts[i] === node && call[0] === 'pointermove');
}

describe('useMagnetic', () => {
  afterEach(() => vi.restoreAllMocks());

  it('does not attach a pointermove listener on a coarse-pointer (touch) device', () => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('coarse'),
      media: query,
    }));
    const addEventListenerSpy = vi.spyOn(HTMLElement.prototype, 'addEventListener');

    const { getByRole } = render(<TestButton />);
    const button = getByRole('button');

    expect(pointerMoveCallsOn(addEventListenerSpy, button)).toHaveLength(0);
  });

  it('attaches a pointermove listener on a fine-pointer (mouse) device', () => {
    window.matchMedia = vi.fn().mockImplementation(() => ({ matches: false, media: '' }));
    const addEventListenerSpy = vi.spyOn(HTMLElement.prototype, 'addEventListener');

    const { getByRole } = render(<TestButton />);
    const button = getByRole('button');

    expect(pointerMoveCallsOn(addEventListenerSpy, button)).toHaveLength(1);
  });
});
