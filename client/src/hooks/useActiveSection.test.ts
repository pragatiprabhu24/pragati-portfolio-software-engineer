import { describe, it, expect } from 'vitest';
import { pickMostVisibleSection } from './useActiveSection';

describe('pickMostVisibleSection', () => {
  it('returns the id of the entry with the highest intersection ratio among intersecting entries', () => {
    const entries = [
      { target: { id: 'about' }, isIntersecting: true, intersectionRatio: 0.4 },
      { target: { id: 'experience' }, isIntersecting: true, intersectionRatio: 0.8 },
      { target: { id: 'projects' }, isIntersecting: false, intersectionRatio: 0 },
    ] as unknown as IntersectionObserverEntry[];

    expect(pickMostVisibleSection(entries, 'about')).toBe('experience');
  });

  it('falls back to the previous active id when nothing is intersecting', () => {
    const entries = [
      { target: { id: 'about' }, isIntersecting: false, intersectionRatio: 0 },
    ] as unknown as IntersectionObserverEntry[];

    expect(pickMostVisibleSection(entries, 'about')).toBe('about');
  });
});
