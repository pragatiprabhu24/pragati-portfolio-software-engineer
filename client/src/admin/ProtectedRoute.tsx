import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/api/auth';
import { resolveAuthGate } from './resolveAuthGate';

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isLoading, isAuthenticated } = useAuth();
  const location = useLocation();
  const gate = resolveAuthGate(isLoading, isAuthenticated);

  if (gate === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-900">
        <p className="text-slate-500 dark:text-slate-400">Checking session…</p>
      </div>
    );
  }

  if (gate === 'redirect') {
    const from = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to="/admin/login" state={{ from }} replace />;
  }

  return <>{children}</>;
}
