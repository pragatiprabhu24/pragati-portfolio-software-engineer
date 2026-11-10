export interface KeyDef {
  id: string;
  label: string;
  /** Width in key-units; 1 = one standard keycap. */
  width: number;
}

// A physically plausible tenkeyless (TKL-minus-function-row) ANSI layout —
// covers everything the brief calls out (Esc, number row, letters, Shift,
// Ctrl, Alt, Space, Enter, Backspace, Tab) without the extra visual noise
// of a numpad or arrow cluster, keeping the composition clean.
export const KEYBOARD_ROWS: KeyDef[][] = [
  [
    { id: 'Escape', label: 'esc', width: 1 },
    { id: 'Digit1', label: '1', width: 1 },
    { id: 'Digit2', label: '2', width: 1 },
    { id: 'Digit3', label: '3', width: 1 },
    { id: 'Digit4', label: '4', width: 1 },
    { id: 'Digit5', label: '5', width: 1 },
    { id: 'Digit6', label: '6', width: 1 },
    { id: 'Digit7', label: '7', width: 1 },
    { id: 'Digit8', label: '8', width: 1 },
    { id: 'Digit9', label: '9', width: 1 },
    { id: 'Digit0', label: '0', width: 1 },
    { id: 'Minus', label: '-', width: 1 },
    { id: 'Equal', label: '=', width: 1 },
    { id: 'Backspace', label: '⌫', width: 2 },
  ],
  [
    { id: 'Tab', label: 'tab', width: 1.5 },
    { id: 'KeyQ', label: 'Q', width: 1 },
    { id: 'KeyW', label: 'W', width: 1 },
    { id: 'KeyE', label: 'E', width: 1 },
    { id: 'KeyR', label: 'R', width: 1 },
    { id: 'KeyT', label: 'T', width: 1 },
    { id: 'KeyY', label: 'Y', width: 1 },
    { id: 'KeyU', label: 'U', width: 1 },
    { id: 'KeyI', label: 'I', width: 1 },
    { id: 'KeyO', label: 'O', width: 1 },
    { id: 'KeyP', label: 'P', width: 1 },
    { id: 'BracketLeft', label: '[', width: 1 },
    { id: 'BracketRight', label: ']', width: 1 },
    { id: 'Backslash', label: '\\', width: 1.5 },
  ],
  [
    { id: 'CapsLock', label: 'caps', width: 1.75 },
    { id: 'KeyA', label: 'A', width: 1 },
    { id: 'KeyS', label: 'S', width: 1 },
    { id: 'KeyD', label: 'D', width: 1 },
    { id: 'KeyF', label: 'F', width: 1 },
    { id: 'KeyG', label: 'G', width: 1 },
    { id: 'KeyH', label: 'H', width: 1 },
    { id: 'KeyJ', label: 'J', width: 1 },
    { id: 'KeyK', label: 'K', width: 1 },
    { id: 'KeyL', label: 'L', width: 1 },
    { id: 'Semicolon', label: ';', width: 1 },
    { id: 'Quote', label: "'", width: 1 },
    { id: 'Enter', label: 'enter', width: 2.25 },
  ],
  [
    { id: 'ShiftLeft', label: 'shift', width: 2.25 },
    { id: 'KeyZ', label: 'Z', width: 1 },
    { id: 'KeyX', label: 'X', width: 1 },
    { id: 'KeyC', label: 'C', width: 1 },
    { id: 'KeyV', label: 'V', width: 1 },
    { id: 'KeyB', label: 'B', width: 1 },
    { id: 'KeyN', label: 'N', width: 1 },
    { id: 'KeyM', label: 'M', width: 1 },
    { id: 'Comma', label: ',', width: 1 },
    { id: 'Period', label: '.', width: 1 },
    { id: 'Slash', label: '/', width: 1 },
    { id: 'ShiftRight', label: 'shift', width: 2.75 },
  ],
  [
    { id: 'ControlLeft', label: 'ctrl', width: 1.25 },
    { id: 'AltLeft', label: 'alt', width: 1.25 },
    { id: 'Space', label: '', width: 6.25 },
    { id: 'AltRight', label: 'alt', width: 1.25 },
    { id: 'ControlRight', label: 'ctrl', width: 1.25 },
  ],
];
