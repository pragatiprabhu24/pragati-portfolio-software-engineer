import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

if (!window.matchMedia) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    // Deprecated aliases still called internally by framer-motion's
    // reduced-motion detection when mounting motion components in jsdom.
    addListener: vi.fn(),
    removeListener: vi.fn(),
  }));
}

if (!('IntersectionObserver' in window)) {
  class MockIntersectionObserver implements IntersectionObserver {
    readonly root = null;
    readonly rootMargin = '';
    readonly thresholds: ReadonlyArray<number> = [];
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
    takeRecords = () => [];
  }
  // @ts-expect-error -- jsdom has no IntersectionObserver; this is a minimal test-only stub
  window.IntersectionObserver = MockIntersectionObserver;
}

// Mock SVGPathElement.getTotalLength() for jsdom compatibility
if (typeof Element !== 'undefined') {
  (Element.prototype as unknown as { getTotalLength: () => number }).getTotalLength =
    function () {
      return 100;
    };
}
