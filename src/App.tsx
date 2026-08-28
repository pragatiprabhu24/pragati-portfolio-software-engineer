import { useCallback, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Cursor } from '@/components/Cursor';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { LoadingScreen } from '@/components/LoadingScreen';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Home } from '@/pages/Home';
import { ProjectDetail } from '@/pages/ProjectDetail';
import { AdminLogin } from '@/admin/pages/AdminLogin';
import { AdminLayout } from '@/admin/AdminLayout';
import { Dashboard } from '@/admin/pages/Dashboard';
import { ProtectedRoute } from '@/admin/ProtectedRoute';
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

function Shell() {
  const [loaded, setLoaded] = useState(false);
  useTheme();
  useDocumentHead();
  const handleLoadingComplete = useCallback(() => setLoaded(true), []);

  return (
    <div data-testid="app-root">
      {!loaded && <LoadingScreen onComplete={handleLoadingComplete} />}
      <Cursor />
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects/:slug" element={<ProjectDetail />} />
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
        </Route>
        {/* No dedicated 404 page exists in this plan's scope; vercel.json rewrites
            every unknown path to index.html, so fall back to Home rather than
            leaving unmatched routes unhandled. A real 404 page is a follow-up. */}
        <Route path="*" element={<Home />} />
      </Routes>
      <Footer />
    </div>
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
