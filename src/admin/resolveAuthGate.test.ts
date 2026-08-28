import { describe, it, expect } from 'vitest';
import { resolveAuthGate } from './resolveAuthGate';

describe('resolveAuthGate', () => {
  it('returns "loading" while the auth check is in flight', () => {
    expect(resolveAuthGate(true, false)).toBe('loading');
  });

  it('returns "allow" once loaded and authenticated', () => {
    expect(resolveAuthGate(false, true)).toBe('allow');
  });

  it('returns "redirect" once loaded and not authenticated', () => {
    expect(resolveAuthGate(false, false)).toBe('redirect');
  });

  it('prioritizes "loading" even if isAuthenticated is stale-true while still loading', () => {
    expect(resolveAuthGate(true, true)).toBe('loading');
  });
});
