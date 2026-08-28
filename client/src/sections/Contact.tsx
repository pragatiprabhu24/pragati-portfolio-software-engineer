import { useState, type FormEvent, type ChangeEvent } from 'react';
import { Container } from '@/components/Container';
import { SectionHeading } from '@/components/SectionHeading';
import { Reveal } from '@/components/Reveal';
import { Button } from '@/components/Button';
import { useSubmitContactMessage } from '@/api/contact';
import { validateContactForm } from './contactValidation';
import { ApiError } from '@/api/client';

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string;
}

const INITIAL_STATE: FormState = { name: '', email: '', subject: '', message: '', website: '' };

export function Contact() {
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const mutation = useSubmitContactMessage();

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

    mutation.mutate(form, {
      onSuccess: () => setForm(INITIAL_STATE),
    });
  }

  return (
    <section id="contact" className="py-32">
      <Container size="narrow">
        <Reveal>
          <SectionHeading eyebrow="Contact" title="Let's build something meaningful." />
        </Reveal>
        <Reveal y={24} className="mt-12">
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            {/* Honeypot: hidden from real users, left blank by them; bots that autofill every field get caught server-side.
                Not aria-hidden (that combined with tabIndex={-1} trips the aria-hidden-focus a11y rule for a still-focusable
                element) and not disabled (a disabled field's value never submits, which would defeat the honeypot). */}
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

            <div>
              <label htmlFor="contact-name" className="mb-2 block text-sm text-fg-muted">
                Name
              </label>
              <input
                id="contact-name"
                value={form.name}
                onChange={handleChange('name')}
                className="w-full rounded-lg border border-border bg-bg-surface px-4 py-3 text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'contact-name-error' : undefined}
              />
              {errors.name && (
                <p id="contact-name-error" className="mt-1 text-sm text-red-400">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="contact-email" className="mb-2 block text-sm text-fg-muted">
                Email
              </label>
              <input
                id="contact-email"
                type="email"
                value={form.email}
                onChange={handleChange('email')}
                className="w-full rounded-lg border border-border bg-bg-surface px-4 py-3 text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'contact-email-error' : undefined}
              />
              {errors.email && (
                <p id="contact-email-error" className="mt-1 text-sm text-red-400">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="contact-subject" className="mb-2 block text-sm text-fg-muted">
                Subject
              </label>
              <input
                id="contact-subject"
                value={form.subject}
                onChange={handleChange('subject')}
                className="w-full rounded-lg border border-border bg-bg-surface px-4 py-3 text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                aria-invalid={Boolean(errors.subject)}
                aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
              />
              {errors.subject && (
                <p id="contact-subject-error" className="mt-1 text-sm text-red-400">
                  {errors.subject}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="contact-message" className="mb-2 block text-sm text-fg-muted">
                Message
              </label>
              <textarea
                id="contact-message"
                rows={5}
                value={form.message}
                onChange={handleChange('message')}
                className="w-full rounded-lg border border-border bg-bg-surface px-4 py-3 text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'contact-message-error' : undefined}
              />
              {errors.message && (
                <p id="contact-message-error" className="mt-1 text-sm text-red-400">
                  {errors.message}
                </p>
              )}
            </div>

            <Button type="submit" disabled={mutation.isPending} className="w-full">
              {mutation.isPending ? 'Sending…' : 'Send message'}
            </Button>

            {mutation.isSuccess && (
              <p role="status" className="text-center text-sm text-accent">
                Thanks — I'll get back to you soon.
              </p>
            )}
            {mutation.isError && (
              <p role="alert" className="text-center text-sm text-red-400">
                {mutation.error instanceof ApiError
                  ? mutation.error.message
                  : 'Something went wrong sending your message. Please try again.'}
              </p>
            )}
          </form>
        </Reveal>
      </Container>
    </section>
  );
}
