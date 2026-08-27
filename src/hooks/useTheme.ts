import { useEffect, useState } from 'react';
import { useSettings } from '@/api/settings';
import { computeThemeVars } from './computeThemeVars';
import type { ThemeMode } from '@/types';

const STORAGE_KEY = 'portfolio-theme-override';

function readOverride(): ThemeMode | null {
  if (typeof window === 'undefined') return null;
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored === 'dark' || stored === 'light' ? stored : null;
}

export function useTheme() {
  const { data: settings, isLoading } = useSettings();
  const [override, setOverride] = useState<ThemeMode | null>(readOverride);

  useEffect(() => {
    if (!settings) return;
    const { mode, vars } = computeThemeVars(settings, override);
    const root = document.documentElement;
    root.setAttribute('data-theme', mode);
    Object.entries(vars).forEach(([key, value]) => root.style.setProperty(key, value));
  }, [settings, override]);

  function toggle() {
    const current = settings ? computeThemeVars(settings, override).mode : 'dark';
    const next: ThemeMode = current === 'dark' ? 'light' : 'dark';
    window.localStorage.setItem(STORAGE_KEY, next);
    setOverride(next);
  }

  return {
    mode: settings ? computeThemeVars(settings, override).mode : 'dark',
    toggle,
    isLoading,
  };
}
