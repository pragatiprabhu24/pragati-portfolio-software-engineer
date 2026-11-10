export interface KeyPress {
  keyId: string;
  needsShift: boolean;
}

const SHIFT_SYMBOL_TO_KEY: Record<string, string> = {
  '!': 'Digit1',
  '@': 'Digit2',
  '#': 'Digit3',
  $: 'Digit4',
  '%': 'Digit5',
  '^': 'Digit6',
  '&': 'Digit7',
  '*': 'Digit8',
  '(': 'Digit9',
  ')': 'Digit0',
  _: 'Minus',
  '+': 'Equal',
  '{': 'BracketLeft',
  '}': 'BracketRight',
  '|': 'Backslash',
  ':': 'Semicolon',
  '"': 'Quote',
  '<': 'Comma',
  '>': 'Period',
  '?': 'Slash',
};

const PLAIN_SYMBOL_TO_KEY: Record<string, string> = {
  '-': 'Minus',
  '=': 'Equal',
  '[': 'BracketLeft',
  ']': 'BracketRight',
  '\\': 'Backslash',
  ';': 'Semicolon',
  "'": 'Quote',
  ',': 'Comma',
  '.': 'Period',
  '/': 'Slash',
  ' ': 'Space',
};

/**
 * Maps a single typed character to the physical key that would produce it,
 * plus whether Shift is needed. Returns null for characters with no
 * reasonable key mapping on this layout (e.g. emoji) — callers should still
 * append the character to the displayed text, just without flashing a key.
 */
export function charToKeyPress(char: string): KeyPress | null {
  if (char === '\n') return { keyId: 'Enter', needsShift: false };
  if (char === '\t') return { keyId: 'Tab', needsShift: false };
  if (/[a-z]/.test(char)) return { keyId: `Key${char.toUpperCase()}`, needsShift: false };
  if (/[A-Z]/.test(char)) return { keyId: `Key${char}`, needsShift: true };
  if (/[0-9]/.test(char)) return { keyId: `Digit${char}`, needsShift: false };
  if (char in SHIFT_SYMBOL_TO_KEY) return { keyId: SHIFT_SYMBOL_TO_KEY[char] as string, needsShift: true };
  if (char in PLAIN_SYMBOL_TO_KEY) return { keyId: PLAIN_SYMBOL_TO_KEY[char] as string, needsShift: false };
  return null;
}
