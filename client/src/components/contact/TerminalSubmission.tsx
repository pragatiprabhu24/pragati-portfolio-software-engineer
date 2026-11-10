import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface TerminalSubmissionProps {
  isPending: boolean;
  isSuccess: boolean;
  isError: boolean;
  errorMessage: string;
  onSendAnother: () => void;
}

const FLAVOR_LINES = ['Initializing connection...', 'Validating message...', 'Preparing payload...', 'Sending to Pragati...'];
const LINE_INTERVAL_MS = 380;

// The 4 lines above are stylized boot-sequence flavor text, not a literal
// progress report — they play out on a fixed short timer regardless of real
// network speed. The final status line is different: it only ever renders
// once the flavor sequence has finished AND the real mutation has actually
// settled, so a slow or failed request never gets narrated as delivered.
export function TerminalSubmission({ isPending, isSuccess, isError, errorMessage, onSendAnother }: TerminalSubmissionProps) {
  const [visibleLines, setVisibleLines] = useState(0);

  useEffect(() => {
    if (visibleLines >= FLAVOR_LINES.length) return;
    const timer = setTimeout(() => setVisibleLines((n) => n + 1), LINE_INTERVAL_MS);
    return () => clearTimeout(timer);
  }, [visibleLines]);

  const flavorDone = visibleLines >= FLAVOR_LINES.length;
  const resolved = flavorDone && !isPending && (isSuccess || isError);
  const stillWaiting = flavorDone && isPending;

  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-2xl border border-border bg-bg-surface/60 p-6 font-mono text-sm shadow-xl backdrop-blur sm:p-8"
    >
      <div className="space-y-2.5">
        {FLAVOR_LINES.slice(0, visibleLines).map((line) => (
          <motion.p
            key={line}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="text-fg-muted"
          >
            <span className="text-accent">{'>'}</span> {line}
          </motion.p>
        ))}

        {stillWaiting && (
          <motion.p
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.4, repeat: Infinity }}
            className="text-fg-muted"
          >
            <span className="text-accent">{'>'}</span> Still sending…
          </motion.p>
        )}

        {resolved && isSuccess && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-accent">
            ✓ Message delivered
          </motion.p>
        )}

        {resolved && isError && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400">
            ✗ {errorMessage}
          </motion.p>
        )}
      </div>

      {resolved && isSuccess && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mt-8 text-center"
        >
          <p className="font-heading text-2xl font-semibold tracking-tight text-fg">Message sent 🚀</p>
          <p className="mt-2 text-sm text-fg-muted">Thanks for reaching out. I&apos;ll get back to you soon.</p>
          <button
            type="button"
            onClick={onSendAnother}
            className="mt-6 rounded-full border border-border px-5 py-2.5 text-xs font-medium uppercase tracking-[0.15em] text-fg transition-colors hover:border-accent hover:text-accent"
          >
            Send another message
          </button>
        </motion.div>
      )}

      {resolved && isError && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-8 text-center">
          <button
            type="button"
            onClick={onSendAnother}
            className="rounded-full border border-border px-5 py-2.5 text-xs font-medium uppercase tracking-[0.15em] text-fg transition-colors hover:border-accent hover:text-accent"
          >
            Try again
          </button>
        </motion.div>
      )}
    </div>
  );
}
