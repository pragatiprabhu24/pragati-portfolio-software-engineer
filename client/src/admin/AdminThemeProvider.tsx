import { useEffect, useState, type ReactNode } from 'react';
import { AdminThemeContext } from './adminThemeContext';

const STORAGE_KEY = 'admin-theme';

function readInitialTheme(): boolean {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === 'dark') return true;
  if (stored === 'light') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function AdminThemeProvider({ children }: { children: ReactNode }) {
  const [isDark, setIsDark] = useState(readInitialTheme);

  // Applied to <html> (not a scoped wrapper div) because AdminDialog/ConfirmDialog
  // render via createPortal(..., document.body) — a wrapper div's class wouldn't
  // reach portaled content, since portals escape their parent's DOM subtree even
  // though they stay inside the React tree. The cleanup on unmount (navigating
  // away from every /admin/* route) prevents this from ever leaking into the
  // public site, which uses its own separate data-theme attribute, not this class.
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, isDark ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', isDark);
    return () => {
      document.documentElement.classList.remove('dark');
    };
  }, [isDark]);

  function toggle() {
    setIsDark((prev) => !prev);
  }

  return <AdminThemeContext.Provider value={{ isDark, toggle }}>{children}</AdminThemeContext.Provider>;
}
