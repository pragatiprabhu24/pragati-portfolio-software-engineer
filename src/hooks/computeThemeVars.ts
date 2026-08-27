import { getFontStack } from '@/config/fonts';
import type { SiteSettings, ThemeMode } from '@/types';

export interface ComputedTheme {
  mode: ThemeMode;
  vars: Record<string, string>;
}

// Mirrors the `:root` CSS defaults in src/styles/index.css, used to fill in any
// field missing from a malformed-but-HTTP-200 settings response so theme
// computation never has to handle `undefined`.
const DEFAULT_SETTINGS: Pick<SiteSettings, 'themeMode' | 'accentColor' | 'fontHeading' | 'fontBody'> = {
  themeMode: 'dark',
  accentColor: '#7c6ff5',
  fontHeading: 'sora',
  fontBody: 'inter',
};

const HEX_COLOR_PATTERN = /^#?([a-f\d]{3}|[a-f\d]{6})$/i;

// --accent is stored as a space-separated RGB triple (see src/styles/index.css)
// so Tailwind's alpha-modifier syntax (e.g. bg-accent/70) works, but the admin
// settings API sends the accent color as a hex string (e.g. "#7C6FF5"). This
// converts between the two, falling back to the default accent on malformed
// input rather than emitting an invalid CSS custom property value.
export function hexToRgbTriple(hex: string): string {
  const match = HEX_COLOR_PATTERN.exec(hex);
  const captured = match?.[1];
  if (!captured) return hexToRgbTriple(DEFAULT_SETTINGS.accentColor);

  let value = captured;
  if (value.length === 3) {
    value = value
      .split('')
      .map((char) => char + char)
      .join('');
  }

  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `${r} ${g} ${b}`;
}

export function computeThemeVars(settings: Partial<SiteSettings>, override: ThemeMode | null): ComputedTheme {
  const themeMode = settings.themeMode ?? DEFAULT_SETTINGS.themeMode;
  const accentColor = settings.accentColor ?? DEFAULT_SETTINGS.accentColor;
  const fontHeading = settings.fontHeading ?? DEFAULT_SETTINGS.fontHeading;
  const fontBody = settings.fontBody ?? DEFAULT_SETTINGS.fontBody;

  const mode = override ?? themeMode;
  return {
    mode,
    vars: {
      '--accent': hexToRgbTriple(accentColor),
      '--font-heading': getFontStack(fontHeading).family,
      '--font-body': getFontStack(fontBody).family,
    },
  };
}
