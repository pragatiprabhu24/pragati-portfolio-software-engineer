import { useState, type ChangeEvent, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useMagnetic } from '@/animations/useMagnetic';
import { useSubmitContactMessage } from '@/api/contact';
import { validateContactForm } from '@/sections/contactValidation';
import { ApiError } from '@/api/client';
import { FloatingLabelField } from './FloatingLabelField';
import { TerminalSubmission } from './TerminalSubmission';

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string;
}

const INITIAL_STATE: FormState = { name: '', email: '', subject: '', message: '', website: '' };

export function ContactForm() {
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const mutation = useSubmitContactMessage();
  const magneticRef = useMagnetic<HTMLButtonElement>(18);

  function handleChange(field: keyof FormState) {
    return (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [field]: event.target.value }));
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    };
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const validationErrors = validateContactForm(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    mutation.mutate(form);
  }

  function handleSendAnother() {
    mutation.reset();
    setForm(INITIAL_STATE);
    setErrors({});
    setSubmitting(false);
  }

  return (
    <div className="rounded-[28px] border border-border bg-bg-surface/40 p-6 shadow-2xl backdrop-blur sm:p-10">
      <h2 className="font-heading text-2xl font-semibold uppercase tracking-tight text-fg sm:text-3xl">Send a message</h2>

      <AnimatePresence mode="wait" initial={false}>
        {submitting ? (
          <motion.div
            key="terminal"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35 }}
            className="mt-8"
          >
            <TerminalSubmission
              isPending={mutation.isPending}
              isSuccess={mutation.isSuccess}
              isError={mutation.isError}
              errorMessage={
                mutation.error instanceof ApiError ? mutation.error.message : 'Something went wrong. Please try again.'
              }
              onSendAnother={handleSendAnother}
            />
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35 }}
            onSubmit={handleSubmit}
            noValidate
            className="mt-8 space-y-5"
          >
            {/* Honeypot: hidden from real users, left blank by them; bots that autofill every field get caught server-side. */}
            <label htmlFor="contact-website" className="sr-only">
              Leave this field blank
            </label>
            <input
              id="contact-website"
              type="text"
              name="website"
              value={form.website}
              onChange={handleChange('website')}
              tabIndex={-1}
              autoComplete="off"
              className="absolute -left-[9999px]"
            />

            <FloatingLabelField label="Name" value={form.name} onChange={handleChange('name')} error={errors.name} />
            <FloatingLabelField
              label="Email"
              type="email"
              value={form.email}
              onChange={handleChange('email')}
              error={errors.email}
            />
            <FloatingLabelField
              label="Subject"
              value={form.subject}
              onChange={handleChange('subject')}
              error={errors.subject}
            />
            <FloatingLabelField
              label="Message"
              multiline
              value={form.message}
              onChange={handleChange('message')}
              error={errors.message}
            />

            <button
              ref={magneticRef}
              type="submit"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3.5 text-sm font-semibold uppercase tracking-[0.1em] text-bg transition-opacity hover:opacity-90"
              data-cursor="hover"
            >
              Send message
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
