import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { charToKeyPress } from './charToKeyId';

export type SequencePhase = 'boot' | 'code' | 'command' | 'checklist' | 'welcome';

export interface TypingSequenceState {
  phase: SequencePhase;
  bootText: string;
  codeText: string;
  commandText: string;
  checklistVisible: number;
  currentKeyId: string | null;
  strongPress: boolean;
}

const BOOT_LINES = ['Initializing workspace...', 'Loading developer environment...', 'Connecting...', 'System ready.'];

const CODE_LINES = [
  'const portfolio = {',
  '  name: "Pragati Prabhu",',
  '  role: "Full Stack Developer",',
  '  stack: [',
  '    "React",',
  '    "Next.js",',
  '    "Java",',
  '    "Spring Boot"',
  '  ]',
  '};',
  '',
  'console.log("Welcome to Pragati\'s Portfolio");',
];

export const CODE_TEXT = CODE_LINES.join('\n');

const COMMAND = 'npm run portfolio';

export const CHECKLIST = ['Portfolio initialized', 'Projects loaded', 'Experience loaded', 'Skills loaded'];
export const WELCOME_MESSAGE = "Welcome to Pragati's Portfolio 🚀";

const INITIAL_STATE: TypingSequenceState = {
  phase: 'boot',
  bootText: '',
  codeText: '',
  commandText: '',
  checklistVisible: 0,
  currentKeyId: null,
  strongPress: false,
};

const REDUCED_MOTION_STATE: TypingSequenceState = {
  phase: 'welcome',
  bootText: BOOT_LINES.join('\n'),
  codeText: CODE_LINES.join('\n'),
  commandText: COMMAND,
  checklistVisible: CHECKLIST.length,
  currentKeyId: null,
  strongPress: false,
};

// Small human-like jitter, with a slightly longer pause after punctuation
// that a real typist would naturally beat-pause on.
function charDelay(char: string): number {
  const base = 42 + Math.random() * 30;
  if (char === '\n') return base + 160;
  if ('{};,'.includes(char)) return base + 90;
  return base;
}

export function useTypingSequence(): TypingSequenceState {
  const reducedMotion = useReducedMotion();
  const [state, setState] = useState<TypingSequenceState>(INITIAL_STATE);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (reducedMotion) {
      setState(REDUCED_MOTION_STATE);
      return;
    }

    let cancelled = false;

    function wait(ms: number): Promise<void> {
      return new Promise((resolve) => {
        timeoutRef.current = setTimeout(resolve, ms);
      });
    }

    async function typeText(text: string, onProgress: (partial: string) => void): Promise<void> {
      let acc = '';
      for (const char of text) {
        if (cancelled) return;
        acc += char;
        const key = charToKeyPress(char);

        if (key?.needsShift) {
          setState((s) => ({ ...s, currentKeyId: 'ShiftLeft', strongPress: false }));
          await wait(45);
          if (cancelled) return;
        }

        onProgress(acc);
        setState((s) => ({ ...s, currentKeyId: key?.keyId ?? null, strongPress: false }));
        await wait(charDelay(char));
      }
      if (cancelled) return;
      setState((s) => ({ ...s, currentKeyId: null }));
    }

    async function runSequence() {
      while (!cancelled) {
        setState(INITIAL_STATE);
        await wait(300);
        if (cancelled) return;

        await typeText(BOOT_LINES.join('\n') + '\n', (partial) => setState((s) => ({ ...s, phase: 'boot', bootText: partial })));
        if (cancelled) return;
        await wait(650);
        if (cancelled) return;

        await typeText(CODE_LINES.join('\n'), (partial) => setState((s) => ({ ...s, phase: 'code', codeText: partial })));
        if (cancelled) return;
        await wait(750);
        if (cancelled) return;

        await typeText(COMMAND, (partial) => setState((s) => ({ ...s, phase: 'command', commandText: partial })));
        if (cancelled) return;
        setState((s) => ({ ...s, currentKeyId: 'Enter', strongPress: true }));
        await wait(240);
        if (cancelled) return;
        setState((s) => ({ ...s, currentKeyId: null, strongPress: false }));
        await wait(450);
        if (cancelled) return;

        for (let i = 1; i <= CHECKLIST.length; i++) {
          setState((s) => ({ ...s, phase: 'checklist', checklistVisible: i }));
          await wait(300);
          if (cancelled) return;
        }
        await wait(450);
        if (cancelled) return;

        setState((s) => ({ ...s, phase: 'welcome' }));
        await wait(2700);
        if (cancelled) return;
      }
    }

    void runSequence();

    return () => {
      cancelled = true;
      clearTimeout(timeoutRef.current);
    };
  }, [reducedMotion]);

  return state;
}
