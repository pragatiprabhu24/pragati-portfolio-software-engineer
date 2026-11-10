import { useId, useState, type ChangeEvent } from 'react';
import { motion } from 'framer-motion';

interface FloatingLabelFieldProps {
  label: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  type?: string;
  multiline?: boolean;
  rows?: number;
  error?: string;
}

export function FloatingLabelField({
  label,
  value,
  onChange,
  type = 'text',
  multiline = false,
  rows = 5,
  error,
}: FloatingLabelFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const [focused, setFocused] = useState(false);
  const floated = focused || value.length > 0;

  const fieldClassName =
    'peer w-full rounded-xl border bg-bg-surface/50 px-4 pb-2.5 pt-6 text-fg backdrop-blur transition-colors focus:outline-none ' +
    (error ? 'border-red-400/60 focus:border-red-400' : 'border-border focus:border-accent');

  return (
    <div className="relative">
      {multiline ? (
        <textarea
          id={id}
          rows={rows}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`${fieldClassName} resize-none`}
        />
      ) : (
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={fieldClassName}
        />
      )}
      <motion.label
        htmlFor={id}
        initial={false}
        animate={floated ? { y: -10, scale: 0.8 } : { y: 0, scale: 1 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        style={{ originX: 0, originY: 0 }}
        className="pointer-events-none absolute left-4 top-4 text-fg-muted"
      >
        {label}
      </motion.label>
      {focused && (
        <motion.span
          layoutId={`field-focus-${id}`}
          className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-accent/40"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.15 }}
        />
      )}
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
