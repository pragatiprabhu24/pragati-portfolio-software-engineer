import { useCallback, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Cursor } from '@/components/Cursor';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { LoadingScreen } from '@/components/LoadingScreen';
import { SystemStatusRail } from '@/components/system-status/SystemStatusRail';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Home } from '@/pages/Home';
import { AdminLogin } from '@/admin/pages/AdminLogin';
import { AdminLayout } from '@/admin/AdminLayout';
import { Dashboard } from '@/admin/pages/Dashboard';
import { Profile } from '@/admin/pages/Profile';
import { SocialLinks } from '@/admin/pages/SocialLinks';
import { Experience } from '@/admin/pages/Experience';
import { Education } from '@/admin/pages/Education';
import { Projects } from '@/admin/pages/Projects';
import { Skills } from '@/admin/pages/Skills';
import { Settings } from '@/admin/pages/Settings';
import { Messages } from '@/admin/pages/Messages';
import { ProtectedRoute } from '@/admin/ProtectedRoute';
import { AdminThemeProvider } from '@/admin/AdminThemeProvider';
import { EmptyState } from '@/admin/components/EmptyState';
import { useTheme } from '@/hooks/useTheme';
import { useDocumentHead } from '@/hooks/useDocumentHead';
import { ApiError } from '@/api/client';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        if (error instanceof ApiError && error.status === 404) return false;
        return failureCount < 3;
      },
    },
  },
});

function AdminShell() {
  return (
    <AdminThemeProvider>
      <Outlet />
    </AdminThemeProvider>
  );
}

function PublicShell() {
  const [loaded, setLoaded] = useState(false);
  useDocumentHead();
  const handleLoadingComplete = useCallback(() => setLoaded(true), []);

  return (
    <div data-testid="app-root">
      {!loaded && <LoadingScreen onComplete={handleLoadingComplete} />}
      <Cursor />
      <Navbar />
      <SystemStatusRail />
      <Outlet />
      <Footer />
    </div>
  );
}

function Shell() {
  useTheme();

  return (
    <Routes>
      <Route element={<PublicShell />}>
        <Route path="/" element={<Home />} />
        {/* Home renders the Projects case-study overlay for this URL. */}
        <Route path="/projects/:slug" element={<Home />} />
        {/* No dedicated 404 page exists in this plan's scope; vercel.json rewrites
            every unknown path to index.html, so fall back to Home rather than
            leaving unmatched routes unhandled. A real 404 page is a follow-up. */}
        <Route path="*" element={<Home />} />
      </Route>
      <Route element={<AdminShell />}>
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="profile" element={<Profile />} />
          <Route path="social-links" element={<SocialLinks />} />
          <Route path="experience" element={<Experience />} />
          <Route path="education" element={<Education />} />
          <Route path="projects" element={<Projects />} />
          <Route path="skills" element={<Skills />} />
          <Route path="settings" element={<Settings />} />
          <Route path="messages" element={<Messages />} />
          <Route path="*" element={<EmptyState message="This section is coming soon." />} />
        </Route>
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ErrorBoundary>
          <MotionConfig reducedMotion="user">
            <Shell />
          </MotionConfig>
        </ErrorBoundary>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
