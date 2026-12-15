import type { ReactNode } from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DEFAULT_RESUME_URL, ResumeFileCard, ResumeNavButton } from './ResumeDownload';

function wrapper({ children }: { children: ReactNode }) {
  // A query that never resolves keeps the profile undefined, so the bundled default is used.
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, queryFn: () => new Promise(() => {}) } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('ResumeDownload', () => {
  it('file card links to the bundled resume as a download', () => {
    render(<ResumeFileCard />, { wrapper });
    const link = screen.getByRole('link', { name: /download resume/i });
    expect(link.getAttribute('href')).toBe(DEFAULT_RESUME_URL);
    expect(link.getAttribute('download')).toBe('Pragati_Prabhu_Resume.pdf');
  });

  it('nav pill links to the bundled resume as a download', () => {
    render(<ResumeNavButton />, { wrapper });
    const link = screen.getByRole('link', { name: /resume/i });
    expect(link.getAttribute('href')).toBe(DEFAULT_RESUME_URL);
    expect(link.hasAttribute('download')).toBe(true);
  });
});
