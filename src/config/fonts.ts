import '@fontsource/sora/400.css';
import '@fontsource/sora/600.css';
import '@fontsource/sora/700.css';
import '@fontsource/space-grotesk/400.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/700.css';
import '@fontsource/unbounded/400.css';
import '@fontsource/unbounded/700.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import type { FontKey } from '@/types';

interface FontStack {
  family: string;
}

// "clash-display" is stored by the backend as a curated font option, but the actual
// Clash Display typeface isn't distributed via npm/@fontsource (it's a Fontshare-only
// release). Unbounded is the closest self-hostable bold geometric display face and is
// used as its real rendering — the admin-facing label still reads "Clash Display".
const FONT_STACKS: Record<FontKey, FontStack> = {
  sora: { family: '"Sora", system-ui, sans-serif' },
  'space-grotesk': { family: '"Space Grotesk", system-ui, sans-serif' },
  'clash-display': { family: '"Unbounded", system-ui, sans-serif' },
  inter: { family: '"Inter", system-ui, sans-serif' },
  'ibm-plex-sans': { family: '"IBM Plex Sans", system-ui, sans-serif' },
  'jetbrains-mono': { family: '"JetBrains Mono", ui-monospace, monospace' },
};

// Used when `key` doesn't match any known stack (e.g. an unrecognized/undefined
// value from the backend) so callers never have to handle an `undefined` result.
const FALLBACK_STACK: FontStack = { family: 'system-ui, sans-serif' };

export function getFontStack(key: FontKey): FontStack {
  return FONT_STACKS[key] ?? FALLBACK_STACK;
}
