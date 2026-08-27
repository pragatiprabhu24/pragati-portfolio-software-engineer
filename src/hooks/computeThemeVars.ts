import { getFontStack } from '@/config/fonts';
import type { SiteSettings, ThemeMode } from '@/types';

export interface ComputedTheme {
  mode: ThemeMode;
  vars: Record<string, string>;
}

export function computeThemeVars(settings: SiteSettings, override: ThemeMode | null): ComputedTheme {
  const mode = override ?? settings.themeMode;
  return {
    mode,
    vars: {
      '--accent': settings.accentColor,
      '--font-heading': getFontStack(settings.fontHeading).family,
      '--font-body': getFontStack(settings.fontBody).family,
    },
  };
}
