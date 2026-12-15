import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Download, FileText } from 'lucide-react';
import { useProfile } from '@/api/profile';
import { useReducedMotion } from '@/hooks/useReducedMotion';

// Bundled resume (client/public). A resume URL set via /admin/profile
// (Profile.resumeUrl) takes precedence when present.
export const DEFAULT_RESUME_URL = '/Pragati_Prabhu_Resume.pdf';
const FILE_NAME = 'Pragati_Prabhu_Resume.pdf';

type Phase = 'idle' | 'fetching' | 'done';

const FETCH_MS = 1100;
const DONE_MS = 2200;

function useResumeUrl(): string {
  const { data: profile } = useProfile();
  return profile?.resumeUrl || DEFAULT_RESUME_URL;
}

// The download itself is a plain <a download> — it starts immediately on
// click. The "fetching → saved" sequence is purely decorative feedback.
function useDownloadPhase() {
  const [phase, setPhase] = useState<Phase>('idle');
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function start() {
    if (phase !== 'idle') return;
    setPhase('fetching');
    timers.current = [
      setTimeout(() => setPhase('done'), FETCH_MS),
      setTimeout(() => setPhase('idle'), FETCH_MS + DONE_MS),
    ];
  }

  return { phase, start };
}

// Hero "file card": a glowing, terminal-flavoured file entry with a rotating
// accent border, a hover-lift and a fake transfer progress bar on click.
export function ResumeFileCard() {
  const url = useResumeUrl();
  const reducedMotion = useReducedMotion();
  const { phase, start } = useDownloadPhase();

  return (
    <motion.a
      href={url}
      download={FILE_NAME}
      onClick={start}
      data-cursor="hover"
      aria-label="Download resume (PDF)"
      whileHover={reducedMotion ? undefined : { y: -3 }}
      whileTap={reducedMotion ? undefined : { scale: 0.98 }}
      className="group relative inline-flex w-full max-w-sm overflow-hidden rounded-2xl p-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
    >
      {/* Rotating conic border — the 1px padding above lets it show as an outline. */}
      <span aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-2xl">
        <motion.span
          className="absolute -inset-[150%]"
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0%, rgb(var(--accent) / 0.9) 10%, transparent 25%, transparent 50%, rgb(var(--accent) / 0.5) 60%, transparent 75%)',
          }}
          animate={reducedMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
        />
      </span>

      <span className="relative flex w-full items-center gap-4 rounded-[15px] bg-bg-surface/95 px-4 py-3.5 text-left backdrop-blur-md">
        {/* PDF glyph with a folded corner. */}
        <span className="relative flex h-12 w-10 shrink-0 items-center justify-center rounded-md border border-accent/40 bg-accent/10 text-accent">
          <FileText size={18} aria-hidden="true" />
          <span
            aria-hidden="true"
            className="absolute -right-px -top-px h-3 w-3 rounded-bl-sm border-b border-l border-accent/40 bg-bg-surface"
          />
          <span className="absolute -bottom-2 rounded bg-accent px-1 font-mono text-[0.5rem] font-bold leading-tight text-bg">
            PDF
          </span>
        </span>

        <span className="min-w-0 flex-1">
          <span className="block truncate font-mono text-sm text-fg">{FILE_NAME}</span>
          <span className="relative mt-1 block h-4 overflow-hidden font-mono text-[0.7rem] text-fg-muted">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={phase}
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -10, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className={`absolute inset-0 ${phase === 'done' ? 'text-accent' : ''}`}
              >
                {phase === 'idle' && 'resume · 2 pages · 15 KB'}
                {phase === 'fetching' && '$ curl -O resume.pdf …'}
                {phase === 'done' && '✓ saved to downloads'}
              </motion.span>
            </AnimatePresence>
          </span>

          {/* Transfer bar. */}
          <span aria-hidden="true" className="mt-2 block h-0.5 overflow-hidden rounded-full bg-fg-muted/15">
            <motion.span
              className="block h-full origin-left rounded-full bg-accent shadow-[0_0_8px_rgb(var(--accent)/0.8)]"
              initial={false}
              animate={{ scaleX: phase === 'idle' ? 0 : 1 }}
              transition={{ duration: phase === 'fetching' ? FETCH_MS / 1000 : 0.3, ease: [0.4, 0, 0.2, 1] }}
            />
          </span>
        </span>

        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
            phase === 'done'
              ? 'border-accent bg-accent text-bg'
              : 'border-accent/40 text-accent group-hover:border-accent group-hover:bg-accent group-hover:text-bg'
          }`}
        >
          {phase === 'done' ? (
            <Check size={16} aria-hidden="true" />
          ) : (
            <motion.span
              animate={reducedMotion || phase === 'fetching' ? undefined : { y: [0, 3, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              className="flex"
            >
              <Download size={16} aria-hidden="true" />
            </motion.span>
          )}
        </span>
      </span>
    </motion.a>
  );
}

// Compact navbar pill.
export function ResumeNavButton({ className = '', onClick }: { className?: string; onClick?: () => void }) {
  const url = useResumeUrl();

  return (
    <a
      href={url}
      download={FILE_NAME}
      onClick={onClick}
      data-cursor="hover"
      className={`group inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/5 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.15em] text-accent transition-colors hover:border-accent hover:bg-accent hover:text-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${className}`}
    >
      <Download size={13} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-y-0.5" />
      Resume
    </a>
  );
}
