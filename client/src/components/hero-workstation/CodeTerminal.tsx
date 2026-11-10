import { useMemo, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { TypingSequenceState } from './useTypingSequence';
import { CHECKLIST, CODE_TEXT, WELCOME_MESSAGE } from './useTypingSequence';
import { tokenizeCode } from './tokenizeCode';

interface CodeTerminalProps {
  state: TypingSequenceState;
}

const MONO_FONT = '"JetBrains Mono", ui-monospace, monospace';

function renderTokens(tokens: { text: string; className: string }[], visibleLength: number): ReactNode[] {
  let remaining = visibleLength;
  const nodes: ReactNode[] = [];
  for (const token of tokens) {
    if (remaining <= 0) break;
    const slice = token.text.slice(0, remaining);
    nodes.push(
      <span key={nodes.length} className={token.className}>
        {slice}
      </span>,
    );
    remaining -= token.text.length;
  }
  return nodes;
}

const Cursor = () => <span className="animate-pulse text-accent">▍</span>;

export function CodeTerminal({ state }: CodeTerminalProps) {
  const codeTokens = useMemo(() => tokenizeCode(CODE_TEXT), []);

  const isBooting = state.phase === 'boot';
  const showEditor = !isBooting;
  const showCommand = state.phase === 'command' || state.phase === 'checklist' || state.phase === 'welcome';
  const showChecklist = state.phase === 'checklist' || state.phase === 'welcome';
  const showWelcome = state.phase === 'welcome';

  return (
    <div
      style={{ fontFamily: MONO_FONT }}
      className="flex h-full w-full flex-col overflow-hidden bg-[#070a10] text-[0.72rem] leading-relaxed sm:text-sm"
    >
      <div className="flex items-center gap-1.5 border-b border-white/5 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
        <span className="ml-3 text-[0.65rem] text-fg-muted/60">portfolio.tsx — pragati@dev</span>
      </div>

      <div className="flex-1 overflow-hidden p-4 sm:p-6">
        {isBooting && (
          <pre className="whitespace-pre-wrap text-fg-muted">
            {state.bootText}
            <Cursor />
          </pre>
        )}

        {showEditor && (
          <div>
            <pre className="whitespace-pre-wrap">
              {renderTokens(codeTokens, state.codeText.length)}
              {state.phase === 'code' && <Cursor />}
            </pre>

            {showCommand && (
              <p className="mt-4 text-fg-muted">
                <span className="text-accent">$</span> {state.commandText}
                {state.phase === 'command' && <Cursor />}
              </p>
            )}

            {showChecklist && (
              <div className="mt-3 space-y-1">
                {CHECKLIST.slice(0, state.checklistVisible).map((line) => (
                  <motion.p
                    key={line}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                    className="text-emerald-400"
                  >
                    ✓ {line}
                  </motion.p>
                ))}
              </div>
            )}

            {showWelcome && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0, textShadow: ['0 0 0px rgb(var(--accent)/0)', '0 0 16px rgb(var(--accent)/0.6)', '0 0 6px rgb(var(--accent)/0.35)'] }}
                transition={{ duration: 1.6, ease: 'easeOut' }}
                className="mt-6 text-base font-semibold text-fg sm:text-lg"
              >
                {WELCOME_MESSAGE}
              </motion.p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
