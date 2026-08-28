// src/App.test.tsx
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import App from './App';

describe('App', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders the app shell without crashing', async () => {
    // Realistic payloads: [] for list endpoints is enough to prove the shell
    // renders and settles — exhaustive per-endpoint shape coverage lives in
    // src/api/queries.test.ts.
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, json: async () => [] } as Response),
    );
    render(<App />);
    await waitFor(() => expect(screen.getByTestId('app-root')).toBeInTheDocument());
  });

  it('stays up when an API response is malformed (truthy but wrong-shaped)', async () => {
    // Regression test for the crash reproduced by the whole-branch review: a
    // malformed-but-HTTP-200 response (`{}` where a list/settings object was
    // expected) used to throw during render (`socialLinks.map is not a
    // function`, or `getFontStack(...).family` on an unrecognized key) with no
    // ErrorBoundary to catch it, blanking the entire React root.
    //
    // With the fix-wave guards in place (asArray() on list endpoints,
    // computeThemeVars() defaults, getFontStack() fallback), this exact
    // scenario no longer throws at all — the app renders normally instead of
    // needing the ErrorBoundary safety net. That's verified here. The
    // ErrorBoundary's own catch-and-render-fallback behavior is verified
    // directly in ErrorBoundary.test.tsx, since nothing in the current App
    // tree throws through the fetch path anymore.
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) } as Response),
    );
    render(<App />);
    await waitFor(() => expect(screen.getByTestId('app-root')).toBeInTheDocument());
  });
});
