import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Projects } from './Projects';
import type { Project } from '@/types';

function makeProject(id: number, name: string, slug: string): Project {
  return {
    id,
    name,
    slug,
    description: `${name} short description`,
    detailedDescription: `${name} detailed description`,
    technologies: ['React.js', 'TypeScript'],
    category: 'Test',
    images: [],
    githubUrl: null,
    liveUrl: null,
    featured: true,
    sortOrder: id,
    createdAt: '',
    updatedAt: '',
  };
}

const PROJECTS = [
  makeProject(1, 'Alpha App', 'alpha-app'),
  makeProject(2, 'Beta Tool', 'beta-tool'),
  makeProject(3, 'Gamma Site', 'gamma-site'),
];

function PathProbe() {
  const location = useLocation();
  return <span data-testid="path">{location.pathname}</span>;
}

function renderAt(path: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  client.setQueryData(['projects'], PROJECTS);
  const page = (
    <>
      <Projects />
      <PathProbe />
    </>
  );
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/" element={page} />
          <Route path="/projects/:slug" element={page} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Projects', () => {
  it('shows every project at once', () => {
    renderAt('/');
    for (const project of PROJECTS) {
      expect(screen.getByRole('link', { name: `Open case study: ${project.name}` })).toBeInTheDocument();
    }
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('opens the case study on click, updates the URL, and closes with Escape', async () => {
    renderAt('/');
    fireEvent.click(screen.getByRole('link', { name: 'Open case study: Beta Tool' }));

    const dialog = await screen.findByRole('dialog', { name: 'Beta Tool' });
    expect(dialog).toHaveTextContent('Beta Tool detailed description');
    expect(screen.getByTestId('path')).toHaveTextContent('/projects/beta-tool');

    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => expect(screen.getByTestId('path')).toHaveTextContent(/^\/$/));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('opens directly from a /projects/:slug URL and offers the next project', async () => {
    renderAt('/projects/gamma-site');
    const dialog = await screen.findByRole('dialog', { name: 'Gamma Site' });
    // Wraps around to the first project.
    expect(dialog).toHaveTextContent('Alpha App');

    fireEvent.click(screen.getByRole('button', { name: /next project/i }));
    await screen.findByRole('dialog', { name: 'Alpha App' });
    expect(screen.getByTestId('path')).toHaveTextContent('/projects/alpha-app');
  });
});
