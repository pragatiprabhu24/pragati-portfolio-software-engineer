import { createContext, useContext } from 'react';

export interface AdminThemeContextValue {
  isDark: boolean;
  toggle: () => void;
}

export const AdminThemeContext = createContext<AdminThemeContextValue | null>(null);

export function useAdminTheme(): AdminThemeContextValue {
  const context = useContext(AdminThemeContext);
  if (!context) {
    throw new Error('useAdminTheme must be used within an AdminThemeProvider');
  }
  return context;
}
