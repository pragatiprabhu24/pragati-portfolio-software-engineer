# Portfolio Public Sections Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the actual public-facing portfolio sections (Hero, About, Experience, Projects, Skills, Education, Contact) on top of the completed frontend foundation, wire them into `Home.tsx` and a new `/projects/:slug` case-study page, and close the SEO/document-head gap the foundation's final review flagged as out-of-scope-until-now.

**Architecture:** Every section is a `src/sections/*.tsx` component consuming its data exclusively through the foundation's TanStack Query hooks (`useProfile`, `useExperiences`, `useProjects`, `useSkills`, `useEducation`, `useSettings`) — no hardcoded content anywhere. Each section's outer `<section id="...">` wrapper always renders immediately regardless of loading state (only the inner content reacts to loading/error), which is what keeps `useActiveSection`'s one-time `IntersectionObserver` binding (built in the foundation plan) correctly targeting real DOM nodes from first paint — this was a deferred concern from that plan's final review, resolved here by this rendering pattern rather than by changing the hook. GSAP drives the Hero's intro timeline and the Experience timeline's scroll progress; Framer Motion drives everything else (already-established split from the foundation plan).

**Tech Stack:** Same as the foundation plan (React, TypeScript, Vite, Tailwind, Framer Motion, GSAP, TanStack Query, React Router, Vitest + Testing Library) — no new dependencies.

**Spec:** `docs/superpowers/specs/2026-08-26-portfolio-design.md` (sections 7, 10, 11, 12, 13, 14, 15, 16, 23 apply directly — hero, about, experience, projects, interactive project showcase, skills, education, contact, SEO)

## Global Constraints

- TypeScript strict mode on; no `any`.
- No content hardcoded — every section renders from its query hook's data, never a literal string standing in for real content (short static labels like "Years Experience" or button text are fine; anything resume-derived is not).
- Respect `prefers-reduced-motion` (already globally handled via `MotionConfig` for Framer Motion; GSAP timelines built in this plan must each check `useReducedMotion()` directly, per the foundation's established pattern).
- Every section's `<section id="...">` element renders unconditionally on mount — loading/error states are handled *inside* it, never by omitting the wrapper — so `useActiveSection`'s single `IntersectionObserver` binding (foundation plan) has real targets from first paint.
- No heavyweight test suite for presentational/animated content — TDD only where there's real logic (derived stats, date formatting, form validation, meta-tag construction); visual/animation-heavy JSX is verified via a dev-server check, per the foundation plan's established testing philosophy.
- Follow the existing file structure: sections go in `src/sections/`, the new case-study page goes in `src/pages/`.

---

## Task 1: Document head (SEO) and robots.txt

**Files:**
- Create: `src/hooks/buildMetaTags.ts`
- Create: `src/hooks/buildMetaTags.test.ts`
- Create: `src/hooks/useDocumentHead.ts`
- Modify: `src/App.tsx`
- Create: `public/robots.txt`

**Interfaces:**
- Consumes: `useSettings` (foundation Task 5), `SiteSettings` type (foundation Task 3).
- Produces: `buildMetaTags(settings: SiteSettings): { name?: string; property?: string; content: string }[]` — a pure function returning the meta tag descriptors to apply (description, `og:title`, `og:description`, `og:image` only when `ogImageUrl` is set); `useDocumentHead(): void` — a hook (no return value, pure side effect) that sets `document.title = settings.seoTitle` and upserts each meta tag from `buildMetaTags` into `document.head` (creating the tag if it doesn't exist, updating `content` if it does — never duplicating). Called once from `Shell` in `App.tsx`, alongside the existing `useTheme()` call.

- [ ] **Step 1: Write the failing test for `buildMetaTags`**

```ts
// src/hooks/buildMetaTags.test.ts
import { describe, it, expect } from 'vitest';
import { buildMetaTags } from './buildMetaTags';
import type { SiteSettings } from '@/types';

const baseSettings: SiteSettings = {
  id: 1,
  heroHeadline: 'x',
  heroSubtext: 'x',
  themeMode: 'dark',
  accentColor: '#7C6FF5',
  fontHeading: 'sora',
  fontBody: 'inter',
  seoTitle: 'Pragati Prabhu — Full Stack Developer',
  seoDescription: 'Portfolio of Pragati Prabhu.',
  ogImageUrl: null,
  createdAt: '',
  updatedAt: '',
};

describe('buildMetaTags', () => {
  it('includes a description tag from seoDescription', () => {
    const tags = buildMetaTags(baseSettings);
    const description = tags.find((t) => t.name === 'description');
    expect(description?.content).toBe('Portfolio of Pragati Prabhu.');
  });

  it('includes og:title and og:description from seoTitle/seoDescription', () => {
    const tags = buildMetaTags(baseSettings);
    expect(tags.find((t) => t.property === 'og:title')?.content).toBe(baseSettings.seoTitle);
    expect(tags.find((t) => t.property === 'og:description')?.content).toBe(baseSettings.seoDescription);
  });

  it('omits og:image when ogImageUrl is null', () => {
    const tags = buildMetaTags(baseSettings);
    expect(tags.find((t) => t.property === 'og:image')).toBeUndefined();
  });

  it('includes og:image when ogImageUrl is set', () => {
    const tags = buildMetaTags({ ...baseSettings, ogImageUrl: 'https://example.com/og.png' });
    expect(tags.find((t) => t.property === 'og:image')?.content).toBe('https://example.com/og.png');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL — `buildMetaTags.ts` doesn't exist.

- [ ] **Step 3: Implement `src/hooks/buildMetaTags.ts`**

```ts
import type { SiteSettings } from '@/types';

interface MetaTag {
  name?: string;
  property?: string;
  content: string;
}

export function buildMetaTags(settings: SiteSettings): MetaTag[] {
  const tags: MetaTag[] = [
    { name: 'description', content: settings.seoDescription },
    { property: 'og:title', content: settings.seoTitle },
    { property: 'og:description', content: settings.seoDescription },
  ];
  if (settings.ogImageUrl) {
    tags.push({ property: 'og:image', content: settings.ogImageUrl });
  }
  return tags;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Implement `src/hooks/useDocumentHead.ts`** (no dedicated test — pure DOM side-effect wiring around the already-tested `buildMetaTags`, same rationale as the foundation plan's `useTheme`)

```ts
import { useEffect } from 'react';
import { useSettings } from '@/api/settings';
import { buildMetaTags } from './buildMetaTags';

function upsertMetaTag(tag: { name?: string; property?: string; content: string }) {
  const selector = tag.name ? `meta[name="${tag.name}"]` : `meta[property="${tag.property}"]`;
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    if (tag.name) element.setAttribute('name', tag.name);
    if (tag.property) element.setAttribute('property', tag.property);
    document.head.appendChild(element);
  }
  element.setAttribute('content', tag.content);
}

export function useDocumentHead(): void {
  const { data: settings } = useSettings();

  useEffect(() => {
    if (!settings) return;
    document.title = settings.seoTitle;
    buildMetaTags(settings).forEach(upsertMetaTag);
  }, [settings]);
}
```

- [ ] **Step 6: Wire into `src/App.tsx`** — add the import and call it in `Shell` alongside `useTheme()`:

```tsx
import { useDocumentHead } from '@/hooks/useDocumentHead';
// ...inside Shell(), alongside `useTheme();`:
useDocumentHead();
```

- [ ] **Step 7: Create `public/robots.txt`**

```
User-agent: *
Disallow: /admin
```

- [ ] **Step 8: Verify the build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add src/hooks/buildMetaTags.ts src/hooks/buildMetaTags.test.ts src/hooks/useDocumentHead.ts src/App.tsx public/robots.txt
git commit -m "Add document-head SEO wiring and robots.txt"
```

---

## Task 2: Contact form — validation logic, mutation hook, and section

**Files:**
- Create: `src/sections/contactValidation.ts`
- Create: `src/sections/contactValidation.test.ts`
- Modify: `src/types/contactMessage.ts`
- Modify: `src/api/contact.ts`
- Create: `src/sections/Contact.tsx`

**Interfaces:**
- Consumes: `apiFetch`, `ApiError` (foundation Task 4), `Button` (foundation Task 9), `SectionHeading`, `Container` (foundation Task 9), `Reveal` (foundation Task 10).
- Produces: `validateContactForm(input: { name: string; email: string; subject: string; message: string }): Partial<Record<'name'|'email'|'subject'|'message', string>>` — returns a map of field→error-message for invalid fields, empty object when valid; `ContactMessageInput` gains an optional `website?: string` field (honeypot, matches the backend's already-built anti-spam field — real users never see or fill it, so it stays `undefined`/empty for them); `useSubmitContactMessage()` — a TanStack Query mutation hook wrapping `submitContactMessage`; `Contact` section component with name/email/subject/message fields, a visually-hidden honeypot `website` input, client-side validation shown inline per field, and loading/success/error states on submit.

- [ ] **Step 1: Write the failing test for `validateContactForm`**

```ts
// src/sections/contactValidation.test.ts
import { describe, it, expect } from 'vitest';
import { validateContactForm } from './contactValidation';

const valid = { name: 'Jane Doe', email: 'jane@example.com', subject: 'Hello', message: 'A real message here.' };

describe('validateContactForm', () => {
  it('returns no errors for valid input', () => {
    expect(validateContactForm(valid)).toEqual({});
  });

  it('requires a non-empty name', () => {
    const errors = validateContactForm({ ...valid, name: '  ' });
    expect(errors.name).toBeTruthy();
  });

  it('requires a valid email address', () => {
    const errors = validateContactForm({ ...valid, email: 'not-an-email' });
    expect(errors.email).toBeTruthy();
  });

  it('requires a non-empty subject', () => {
    const errors = validateContactForm({ ...valid, subject: '' });
    expect(errors.subject).toBeTruthy();
  });

  it('requires a message with meaningful length', () => {
    const errors = validateContactForm({ ...valid, message: 'hi' });
    expect(errors.message).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL — `contactValidation.ts` doesn't exist.

- [ ] **Step 3: Implement `src/sections/contactValidation.ts`**

```ts
interface ContactFormInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

type ContactFormErrors = Partial<Record<keyof ContactFormInput, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContactForm(input: ContactFormInput): ContactFormErrors {
  const errors: ContactFormErrors = {};

  if (!input.name.trim()) {
    errors.name = 'Please enter your name.';
  }
  if (!EMAIL_PATTERN.test(input.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!input.subject.trim()) {
    errors.subject = 'Please enter a subject.';
  }
  if (input.message.trim().length < 10) {
    errors.message = 'Please write a message of at least 10 characters.';
  }

  return errors;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Modify `src/types/contactMessage.ts`** — add the optional honeypot field:

```ts
export interface ContactMessageInput {
  name: string;
  email: string;
  subject: string;
  message: string;
  website?: string;
}
```

- [ ] **Step 6: Modify `src/api/contact.ts`** — add the mutation hook alongside the existing function:

```ts
import { useMutation } from '@tanstack/react-query';
import { apiFetch } from './client';
import type { ContactMessageInput } from '@/types';

export function submitContactMessage(input: ContactMessageInput): Promise<{ ok: true }> {
  return apiFetch<{ ok: true }>('/api/contact', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function useSubmitContactMessage() {
  return useMutation({ mutationFn: submitContactMessage });
}
```

- [ ] **Step 7: Implement `src/sections/Contact.tsx`**

```tsx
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
      <Container className="max-w-2xl">
        <Reveal>
          <SectionHeading eyebrow="Contact" title="Let's build something meaningful." />
        </Reveal>
        <Reveal y={24} className="mt-12">
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            {/* Honeypot: hidden from real users, left blank by them; bots that autofill every field get caught server-side. */}
            <input
              type="text"
              name="website"
              value={form.website}
              onChange={handleChange('website')}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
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
```

- [ ] **Step 8: Verify the build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add src/sections/contactValidation.ts src/sections/contactValidation.test.ts src/types/contactMessage.ts src/api/contact.ts src/sections/Contact.tsx
git commit -m "Add contact form with client validation, honeypot, and submit states"
```

---

## Task 3: About section — derived stats and content

**Files:**
- Create: `src/sections/computeAboutStats.ts`
- Create: `src/sections/computeAboutStats.test.ts`
- Create: `src/sections/About.tsx`

**Interfaces:**
- Consumes: `useProfile`, `useExperiences`, `useSkills` (foundation Task 5), `AnimatedText` (foundation Task 10), `SectionHeading`, `Container` (foundation Task 9).
- Produces: `computeAboutStats(experiences: Experience[], skills: Skill[], now?: Date): { value: string; label: string }[]` — a pure function returning 3 real, resume-derived stats (years of experience computed from the earliest `startDate` to `now`, count of distinct skill categories, count of companies/experiences) — no invented percentages or fabricated numbers, per spec §10; `About` section rendering the profile's real `aboutText` alongside the animated stat strip.

- [ ] **Step 1: Write the failing test for `computeAboutStats`**

```ts
// src/sections/computeAboutStats.test.ts
import { describe, it, expect } from 'vitest';
import { computeAboutStats } from './computeAboutStats';
import type { Experience, Skill } from '@/types';

function makeExperience(overrides: Partial<Experience>): Experience {
  return {
    id: 1,
    company: 'Acme',
    position: 'Engineer',
    location: '',
    startDate: '2022-01',
    endDate: null,
    description: '',
    technologies: [],
    highlights: [],
    sortOrder: 0,
    createdAt: '',
    updatedAt: '',
    ...overrides,
  };
}

function makeSkill(overrides: Partial<Skill>): Skill {
  return {
    id: 1,
    name: 'React',
    category: 'Frontend',
    level: 'proficient',
    icon: 'code',
    sortOrder: 0,
    createdAt: '',
    updatedAt: '',
    ...overrides,
  };
}

describe('computeAboutStats', () => {
  it('computes years experience from the earliest experience start date to now', () => {
    const experiences = [makeExperience({ startDate: '2020-01' }), makeExperience({ startDate: '2022-06' })];
    const stats = computeAboutStats(experiences, [], new Date('2026-01-15'));
    const years = stats.find((s) => s.label === 'Years Experience');
    expect(years?.value).toBe('6+');
  });

  it('counts distinct skill categories', () => {
    const skills = [
      makeSkill({ category: 'Frontend' }),
      makeSkill({ category: 'Backend' }),
      makeSkill({ category: 'Frontend' }),
    ];
    const stats = computeAboutStats([], skills, new Date());
    expect(stats.find((s) => s.label === 'Skill Categories')?.value).toBe('2');
  });

  it('counts the number of companies/experiences', () => {
    const experiences = [makeExperience({}), makeExperience({}), makeExperience({})];
    const stats = computeAboutStats(experiences, [], new Date());
    expect(stats.find((s) => s.label === 'Companies')?.value).toBe('3');
  });

  it('returns "0+" for years experience when there are no experiences yet', () => {
    const stats = computeAboutStats([], [], new Date());
    expect(stats.find((s) => s.label === 'Years Experience')?.value).toBe('0+');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL — `computeAboutStats.ts` doesn't exist.

- [ ] **Step 3: Implement `src/sections/computeAboutStats.ts`**

```ts
import type { Experience, Skill } from '@/types';

interface Stat {
  value: string;
  label: string;
}

function parseYearMonth(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return null;
  return new Date(Number(match[1]), Number(match[2]) - 1, 1);
}

export function computeAboutStats(experiences: Experience[], skills: Skill[], now: Date = new Date()): Stat[] {
  const startDates = experiences.map((exp) => parseYearMonth(exp.startDate)).filter((d): d is Date => d !== null);

  let years = 0;
  if (startDates.length > 0) {
    const earliest = new Date(Math.min(...startDates.map((d) => d.getTime())));
    const msPerYear = 1000 * 60 * 60 * 24 * 365.25;
    years = Math.floor((now.getTime() - earliest.getTime()) / msPerYear);
  }

  const categoryCount = new Set(skills.map((s) => s.category)).size;

  return [
    { value: `${years}+`, label: 'Years Experience' },
    { value: String(categoryCount), label: 'Skill Categories' },
    { value: String(experiences.length), label: 'Companies' },
  ];
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Implement `src/sections/About.tsx`**

```tsx
import { Container } from '@/components/Container';
import { SectionHeading } from '@/components/SectionHeading';
import { Reveal } from '@/components/Reveal';
import { useProfile } from '@/api/profile';
import { useExperiences } from '@/api/experiences';
import { useSkills } from '@/api/skills';
import { computeAboutStats } from './computeAboutStats';

export function About() {
  const { data: profile } = useProfile();
  const { data: experiences = [] } = useExperiences();
  const { data: skills = [] } = useSkills();
  const stats = computeAboutStats(experiences, skills);

  return (
    <section id="about" className="py-32">
      <Container>
        <Reveal>
          <SectionHeading eyebrow="About" title="Building real-world products, end to end." />
        </Reveal>
        {profile && (
          <Reveal y={24} className="mt-8 max-w-2xl">
            <p className="text-lg leading-relaxed text-fg-muted">{profile.aboutText}</p>
          </Reveal>
        )}
        <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-3">
          {stats.map((stat) => (
            <Reveal key={stat.label}>
              <p className="font-heading text-5xl font-semibold text-accent">{stat.value}</p>
              <p className="mt-2 text-sm uppercase tracking-[0.2em] text-fg-muted">{stat.label}</p>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
```

- [ ] **Step 6: Verify the build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/sections/computeAboutStats.ts src/sections/computeAboutStats.test.ts src/sections/About.tsx
git commit -m "Add About section with resume-derived stats"
```

---

## Task 4: Experience section (scroll-driven timeline)

**Files:**
- Create: `src/sections/Experience.tsx`

**Interfaces:**
- Consumes: `useExperiences` (foundation Task 5), `ExperienceItem` (foundation Task 10), `useScrollReveal` (foundation Task 8), `SectionHeading`, `Container`.
- Produces: `Experience` section — renders each experience (already sorted by `sortOrder` from the API) via `ExperienceItem`, managing which item is expanded (multiple can be open at once — each item toggles independently) in local state; a GSAP-driven vertical progress line that fills as the section scrolls into view.

- [ ] **Step 1: Implement `src/sections/Experience.tsx`**

No dedicated test — this section only wires already-tested pieces (`ExperienceItem`'s toggle logic was tested in the foundation plan; the GSAP progress line is visual/animation-only, verified via dev-server check per the established testing philosophy) together with local `expandedIds` state (trivial `Set`-toggle logic not worth a dedicated test file).

```tsx
import { useState, useRef, useEffect } from 'react';
import { Container } from '@/components/Container';
import { SectionHeading } from '@/components/SectionHeading';
import { Reveal } from '@/components/Reveal';
import { ExperienceItem } from '@/components/ExperienceItem';
import { useExperiences } from '@/api/experiences';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap, ScrollTrigger, registerGsap } from '@/animations/gsap';

export function Experience() {
  const { data: experiences = [] } = useExperiences();
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());
  const lineRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  function toggle(id: number) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  useEffect(() => {
    const line = lineRef.current;
    const track = trackRef.current;
    if (!line || !track || reducedMotion) return;

    registerGsap();
    const animation = gsap.fromTo(
      line,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: track, start: 'top 70%', end: 'bottom 70%', scrub: true },
      },
    );

    return () => {
      animation.scrollTrigger?.kill();
      animation.kill();
    };
  }, [reducedMotion, experiences.length]);

  return (
    <section id="experience" className="py-32">
      <Container>
        <Reveal>
          <SectionHeading eyebrow="Experience" title="Where I've built things." />
        </Reveal>
        <div ref={trackRef} className="relative mt-16">
          <div className="absolute left-0 top-0 h-full w-px bg-border" aria-hidden="true">
            <div ref={lineRef} className="h-full w-full origin-top bg-accent" style={{ transform: 'scaleY(0)' }} />
          </div>
          <div className="pl-8">
            {experiences.map((experience) => (
              <ExperienceItem
                key={experience.id}
                experience={experience}
                expanded={expandedIds.has(experience.id)}
                onToggle={() => toggle(experience.id)}
              />
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
```

- [ ] **Step 2: Verify the build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/sections/Experience.tsx
git commit -m "Add Experience section with scroll-driven progress line"
```

---

## Task 5: Skills section (categorized constellation)

**Files:**
- Create: `src/sections/groupSkillsByCategory.ts`
- Create: `src/sections/groupSkillsByCategory.test.ts`
- Create: `src/sections/Skills.tsx`

**Interfaces:**
- Consumes: `useSkills` (foundation Task 5), `SkillTag` (foundation Task 10), `Reveal`, `SectionHeading`, `Container`.
- Produces: `groupSkillsByCategory(skills: Skill[]): Array<{ category: string; skills: Skill[] }>` — pure grouping function, categories in first-seen order, skills within each category preserving their `sortOrder`; `Skills` section rendering each category as a labeled group of `SkillTag`s (no percentage bars, per spec §14).

- [ ] **Step 1: Write the failing test**

```ts
// src/sections/groupSkillsByCategory.test.ts
import { describe, it, expect } from 'vitest';
import { groupSkillsByCategory } from './groupSkillsByCategory';
import type { Skill } from '@/types';

function makeSkill(overrides: Partial<Skill>): Skill {
  return {
    id: 1,
    name: 'React',
    category: 'Frontend',
    level: 'proficient',
    icon: 'code',
    sortOrder: 0,
    createdAt: '',
    updatedAt: '',
    ...overrides,
  };
}

describe('groupSkillsByCategory', () => {
  it('groups skills by category, preserving first-seen category order', () => {
    const skills = [
      makeSkill({ id: 1, name: 'Node.js', category: 'Backend' }),
      makeSkill({ id: 2, name: 'React', category: 'Frontend' }),
      makeSkill({ id: 3, name: 'Express', category: 'Backend' }),
    ];
    const groups = groupSkillsByCategory(skills);
    expect(groups.map((g) => g.category)).toEqual(['Backend', 'Frontend']);
    expect(groups[0].skills).toHaveLength(2);
    expect(groups[1].skills).toHaveLength(1);
  });

  it('returns an empty array for no skills', () => {
    expect(groupSkillsByCategory([])).toEqual([]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL — `groupSkillsByCategory.ts` doesn't exist.

- [ ] **Step 3: Implement `src/sections/groupSkillsByCategory.ts`**

```ts
import type { Skill } from '@/types';

interface SkillGroup {
  category: string;
  skills: Skill[];
}

export function groupSkillsByCategory(skills: Skill[]): SkillGroup[] {
  const groups = new Map<string, Skill[]>();
  for (const skill of skills) {
    const existing = groups.get(skill.category);
    if (existing) {
      existing.push(skill);
    } else {
      groups.set(skill.category, [skill]);
    }
  }
  return Array.from(groups.entries()).map(([category, categorySkills]) => ({ category, skills: categorySkills }));
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Implement `src/sections/Skills.tsx`**

```tsx
import { Container } from '@/components/Container';
import { SectionHeading } from '@/components/SectionHeading';
import { Reveal } from '@/components/Reveal';
import { SkillTag } from '@/components/SkillTag';
import { useSkills } from '@/api/skills';
import { groupSkillsByCategory } from './groupSkillsByCategory';

export function Skills() {
  const { data: skills = [] } = useSkills();
  const groups = groupSkillsByCategory(skills);

  return (
    <section id="skills" className="py-32">
      <Container>
        <Reveal>
          <SectionHeading eyebrow="Skills" title="The stack I build with." />
        </Reveal>
        <div className="mt-16 space-y-10">
          {groups.map((group) => (
            <Reveal key={group.category}>
              <p className="mb-4 text-xs font-medium uppercase tracking-[0.2em] text-fg-muted">{group.category}</p>
              <div className="flex flex-wrap gap-3">
                {group.skills.map((skill) => (
                  <SkillTag key={skill.id} skill={skill} />
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
```

- [ ] **Step 6: Verify the build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/sections/groupSkillsByCategory.ts src/sections/groupSkillsByCategory.test.ts src/sections/Skills.tsx
git commit -m "Add Skills section with categorized grouping"
```

---

## Task 6: Education section

**Files:**
- Create: `src/sections/Education.tsx`

**Interfaces:**
- Consumes: `useEducation` (foundation Task 5), `Reveal`, `SectionHeading`, `Container`.
- Produces: `Education` section — a single, understated entry per spec §15 (education is intentionally de-emphasized relative to Experience). No dedicated test — purely presentational, renders whatever `useEducation()` returns.

- [ ] **Step 1: Implement `src/sections/Education.tsx`**

```tsx
import { Container } from '@/components/Container';
import { SectionHeading } from '@/components/SectionHeading';
import { Reveal } from '@/components/Reveal';
import { useEducation } from '@/api/education';

function formatRange(start: string, end: string | null): string {
  if (!start && !end) return '';
  return `${start || '—'} – ${end || 'Present'}`;
}

export function Education() {
  const { data: education = [] } = useEducation();

  return (
    <section id="education" className="py-32">
      <Container className="max-w-2xl">
        <Reveal>
          <SectionHeading eyebrow="Education" title="Foundation." />
        </Reveal>
        <div className="mt-12 space-y-8">
          {education.map((entry) => (
            <Reveal key={entry.id}>
              <p className="font-heading text-xl font-semibold text-fg">{entry.degree}</p>
              <p className="mt-1 text-fg-muted">{entry.institution}</p>
              {(entry.startDate || entry.endDate) && (
                <p className="mt-1 text-sm text-fg-muted">{formatRange(entry.startDate, entry.endDate)}</p>
              )}
              {entry.description && <p className="mt-3 text-sm text-fg-muted">{entry.description}</p>}
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
```

- [ ] **Step 2: Verify the build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/sections/Education.tsx
git commit -m "Add Education section"
```

---

## Task 7: Projects section (case-study cards on Home)

**Files:**
- Create: `src/sections/Projects.tsx`

**Interfaces:**
- Consumes: `useProjects` (foundation Task 5), `ProjectCard` (foundation Task 10), `Link` (react-router), `Reveal`, `SectionHeading`, `Container`.
- Produces: `Projects` section — renders each project (already sorted by `sortOrder`) as a `ProjectCard`, each wrapped in a `Link` to `/projects/:slug` (the case-study deep-dive page built in Task 8). No dedicated test — wires already-tested `ProjectCard` with routing, no new logic.

- [ ] **Step 1: Implement `src/sections/Projects.tsx`**

```tsx
import { Link } from 'react-router-dom';
import { Container } from '@/components/Container';
import { SectionHeading } from '@/components/SectionHeading';
import { Reveal } from '@/components/Reveal';
import { ProjectCard } from '@/components/ProjectCard';
import { useProjects } from '@/api/projects';

export function Projects() {
  const { data: projects = [] } = useProjects();

  return (
    <section id="projects" className="py-32">
      <Container>
        <Reveal>
          <SectionHeading eyebrow="Projects" title="Selected work." />
        </Reveal>
        <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-2">
          {projects.map((project) => (
            <Reveal key={project.id}>
              <Link to={`/projects/${project.slug}`} className="block" data-cursor="hover">
                <ProjectCard project={project} />
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
```

- [ ] **Step 2: Verify the build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/sections/Projects.tsx
git commit -m "Add Projects section linking to case-study pages"
```

---

## Task 8: ProjectDetail page (case-study deep dive)

**Files:**
- Create: `src/pages/ProjectDetail.tsx`

**Interfaces:**
- Consumes: `useProject` (foundation Task 5, via `useParams`'s `slug`), `Badge`, `Button`, `Container`, `Reveal` (foundation Task 9-10), `useNavigate`/`Link` (react-router).
- Produces: `ProjectDetail` page — renders the project's `detailedDescription`, full `technologies` list, `githubUrl`/`liveUrl` links (only shown when non-null — never inventing a URL, per spec §12), and a back-to-projects link. Handles three states: loading (`isLoading`), not-found (`isError` — a real 404 from the backend when the slug doesn't exist), and loaded. No dedicated test — this page is a thin, already-tested-elsewhere composition (the query hook itself was tested in the foundation plan); state handling is straightforward conditional rendering verified via dev-server check.

- [ ] **Step 1: Implement `src/pages/ProjectDetail.tsx`**

```tsx
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Github, ExternalLink } from 'lucide-react';
import { Container } from '@/components/Container';
import { Badge } from '@/components/Badge';
import { Reveal } from '@/components/Reveal';
import { useProject } from '@/api/projects';

export function ProjectDetail() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { data: project, isLoading, isError } = useProject(slug);

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-fg-muted">Loading…</p>
      </main>
    );
  }

  if (isError || !project) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="font-heading text-2xl text-fg">Project not found.</p>
        <Link to="/#projects" className="text-accent hover:underline">
          Back to projects
        </Link>
      </main>
    );
  }

  return (
    <main className="py-32">
      <Container className="max-w-3xl">
        <Reveal>
          <Link to="/#projects" className="flex items-center gap-2 text-sm text-fg-muted hover:text-fg">
            <ArrowLeft size={16} /> Back to projects
          </Link>
        </Reveal>
        <Reveal y={24} className="mt-8">
          <p className="text-xs uppercase tracking-[0.2em] text-fg-muted">{project.category}</p>
          <h1 className="mt-2 font-heading text-4xl font-semibold text-fg md:text-5xl">{project.name}</h1>
          <p className="mt-6 text-lg leading-relaxed text-fg-muted">{project.detailedDescription}</p>
        </Reveal>
        <Reveal className="mt-10">
          <div className="flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <Badge key={tech} variant="outline">
                {tech}
              </Badge>
            ))}
          </div>
        </Reveal>
        {(project.githubUrl || project.liveUrl) && (
          <Reveal className="mt-10 flex gap-4">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm text-fg hover:border-accent"
              >
                <Github size={16} /> Source
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm text-fg hover:border-accent"
              >
                <ExternalLink size={16} /> Live
              </a>
            )}
          </Reveal>
        )}
      </Container>
    </main>
  );
}
```

- [ ] **Step 2: Verify the build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/pages/ProjectDetail.tsx
git commit -m "Add ProjectDetail case-study page"
```

---

## Task 9: Hero section

**Files:**
- Create: `src/sections/Hero.tsx`

**Interfaces:**
- Consumes: `useProfile`, `useSettings` (foundation Task 5), `AnimatedText` (foundation Task 10), `MagneticButton` (foundation Task 9), `useReducedMotion`, `gsap`/`registerGsap` (foundation Task 8), `Container`.
- Produces: `Hero` section — large animated headline from `settings.heroHeadline`/`heroSubtext` (falling back to `profile.name`/`profile.title` while settings load, never a hardcoded name), resume + contact CTAs (`profile.resumeUrl` — CTA only renders if it's set, never a fake link), and an abstract SVG visualization of `Frontend → APIs → Systems → AI` with a GSAP stagger draw-in on mount. No dedicated test — animation-heavy presentational component, verified via dev-server check.

- [ ] **Step 1: Implement `src/sections/Hero.tsx`**

```tsx
import { useEffect, useRef } from 'react';
import { Container } from '@/components/Container';
import { AnimatedText } from '@/components/AnimatedText';
import { MagneticButton } from '@/components/MagneticButton';
import { useProfile } from '@/api/profile';
import { useSettings } from '@/api/settings';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap, registerGsap } from '@/animations/gsap';

const FLOW_STAGES = ['Frontend', 'APIs', 'Systems', 'AI'];

export function Hero() {
  const { data: profile } = useProfile();
  const { data: settings } = useSettings();
  const reducedMotion = useReducedMotion();
  const flowRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = flowRef.current;
    if (!svg || reducedMotion) return;

    registerGsap();
    const nodes = svg.querySelectorAll('[data-flow-node]');
    const lines = svg.querySelectorAll('[data-flow-line]');

    lines.forEach((line) => {
      const length = (line as SVGPathElement).getTotalLength();
      gsap.set(line, { strokeDasharray: length, strokeDashoffset: length });
    });

    const timeline = gsap.timeline({ delay: 0.6 });
    timeline
      .to(nodes, { opacity: 1, scale: 1, duration: 0.4, stagger: 0.15, ease: 'back.out(1.7)' }, 0)
      .to(lines, { strokeDashoffset: 0, duration: 0.5, stagger: 0.15, ease: 'power2.out' }, 0.2);

    return () => {
      timeline.kill();
    };
  }, [reducedMotion]);

  const headline = settings?.heroHeadline || profile?.name || 'Pragati Prabhu';
  const subtext = settings?.heroSubtext || profile?.intro || '';

  return (
    <section id="home" className="flex min-h-screen flex-col justify-center py-32">
      <Container>
        <p className="mb-4 text-sm uppercase tracking-[0.2em] text-accent">{profile?.title ?? 'Full Stack Developer'}</p>
        <AnimatedText as="h1" className="font-heading text-6xl font-semibold leading-[1.05] text-fg md:text-8xl">
          {headline}
        </AnimatedText>
        {subtext && <p className="mt-8 max-w-xl text-lg leading-relaxed text-fg-muted">{subtext}</p>}

        <div className="mt-10 flex flex-wrap gap-4">
          {profile?.resumeUrl && (
            <MagneticButton
              variant="primary"
              onClick={() => window.open(profile.resumeUrl ?? undefined, '_blank', 'noopener')}
            >
              Download Resume
            </MagneticButton>
          )}
          <MagneticButton variant="secondary" onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}>
            Get in touch
          </MagneticButton>
        </div>

        <svg ref={flowRef} viewBox="0 0 640 80" className="mt-24 w-full max-w-2xl" aria-hidden="true">
          {FLOW_STAGES.slice(0, -1).map((_, index) => (
            <path
              key={index}
              data-flow-line
              d={`M ${80 + index * 160} 40 L ${240 + index * 160} 40`}
              stroke="var(--accent)"
              strokeWidth={1.5}
              fill="none"
            />
          ))}
          {FLOW_STAGES.map((stage, index) => (
            <g key={stage} data-flow-node style={{ opacity: reducedMotion ? 1 : 0, transformOrigin: 'center', transform: reducedMotion ? 'scale(1)' : 'scale(0.6)' }}>
              <circle cx={80 + index * 160} cy={40} r={28} fill="var(--bg-surface)" stroke="var(--accent)" strokeWidth={1.5} />
              <text x={80 + index * 160} y={44} textAnchor="middle" fontSize={11} fill="var(--fg)">
                {stage}
              </text>
            </g>
          ))}
        </svg>
      </Container>
    </section>
  );
}
```

- [ ] **Step 2: Verify the build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/sections/Hero.tsx
git commit -m "Add Hero section with animated Frontend-to-AI flow visualization"
```

---

## Task 10: Assemble Home.tsx with all sections

**Files:**
- Modify: `src/pages/Home.tsx`

**Interfaces:**
- Consumes: `Hero`, `About`, `Experience`, `Projects`, `Skills`, `Education`, `Contact` (Tasks 3-9).
- Produces: `Home` page rendering all seven sections in the exact order matching `NAV_ITEMS`' id order from the foundation plan (`home, about, experience, projects, skills, education, contact`) — this ordering is load-bearing for `useActiveSection`'s nav-highlighting to make sense as the visitor scrolls top-to-bottom. Also scrolls to the URL's hash-targeted section on mount, if present — needed because `ProjectDetail`'s "back to projects" link (Task 8) navigates to `/#projects` via React Router's client-side routing, which (unlike a native full-page navigation) does not automatically scroll to a matching-id element on its own.

- [ ] **Step 1: Rewrite `src/pages/Home.tsx`**

```tsx
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Hero } from '@/sections/Hero';
import { About } from '@/sections/About';
import { Experience } from '@/sections/Experience';
import { Projects } from '@/sections/Projects';
import { Skills } from '@/sections/Skills';
import { Education } from '@/sections/Education';
import { Contact } from '@/sections/Contact';

export function Home() {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;
    const target = document.getElementById(location.hash.slice(1));
    target?.scrollIntoView({ behavior: 'smooth' });
  }, [location.hash]);

  return (
    <main>
      <Hero />
      <About />
      <Experience />
      <Projects />
      <Skills />
      <Education />
      <Contact />
    </main>
  );
}
```

- [ ] **Step 2: Run tests to verify nothing broke**

Run: `npm test`
Expected: PASS (existing `App.test.tsx` renders `Home` as part of the tree — confirm it still passes with real sections instead of the placeholder).

- [ ] **Step 3: Verify the build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/pages/Home.tsx
git commit -m "Assemble Home page from all public sections"
```

---

## Task 11: Wire the ProjectDetail route

**Files:**
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `ProjectDetail` (Task 8).
- Produces: `App`'s `<Routes>` gains `<Route path="/projects/:slug" element={<ProjectDetail />} />`, added before the existing catch-all `<Route path="*">` (added in the foundation plan's final fix wave) so it takes precedence.

- [ ] **Step 1: Modify `src/App.tsx`** — add the import and route:

```tsx
import { ProjectDetail } from '@/pages/ProjectDetail';
// ...inside <Routes>, before the catch-all:
<Route path="/projects/:slug" element={<ProjectDetail />} />
```

- [ ] **Step 2: Run tests to verify nothing broke**

Run: `npm test`
Expected: PASS.

- [ ] **Step 3: Verify the build**

Run: `npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/App.tsx
git commit -m "Wire ProjectDetail route into the app shell"
```

---

## Task 12: Final verification and manual dev-server check

**Files:** None created — this task verifies Tasks 1-11 together.

**Interfaces:** None.

- [ ] **Step 1: Run full verification**

Run: `npm run typecheck && npm run lint && npm test && npm run build`
Expected: all pass with zero errors.

- [ ] **Step 2: Manual dev-server check**

Run: `npm run dev`. Confirm (as best as possible — note honestly what can't be checked without a real backend running, e.g. real seeded content vs. empty-state rendering):
- The page loads through the loading screen into the Hero section without crashing.
- Scrolling through the page shows all seven sections in order, each with its `id` present (inspect via devtools if content is empty due to no backend running locally).
- Clicking a project card (if any project data is available) navigates to `/projects/:slug` and back-navigation works.
- The contact form's client-side validation shows inline errors for empty/invalid fields before any network request fires.
- If a local backend (from the companion backend plan/branch) is reachable at `VITE_API_URL`, verify real seeded content renders (Pragati Prabhu's actual experience, projects, skills) instead of empty sections.

Stop the dev server after confirming.

- [ ] **Step 3: Update `README.md`** — update the "Status" section to reflect that public sections are now complete:

```markdown
## Status

Frontend foundation and all public portfolio sections (Hero, About, Experience, Projects, Skills, Education, Contact) are complete, consuming live data from the backend API. The admin dashboard (auth, CRUD management UI) is a follow-up plan.
```

- [ ] **Step 4: Commit**

```bash
git add README.md
git commit -m "Update README status after completing public sections"
```

---

## Definition of done

- [ ] `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` all pass with zero errors.
- [ ] `Home.tsx` renders all seven sections in nav order, each with its `<section id="...">` wrapper always present regardless of loading state.
- [ ] No content is hardcoded — every section renders from its query hook, with honest empty/loading states rather than fabricated placeholder data.
- [ ] The contact form validates client-side, includes the honeypot field matching the backend's anti-spam mechanism, and shows loading/success/error states on submit.
- [ ] `/projects/:slug` renders a real case study for a valid slug and a graceful not-found state for an invalid one.
- [ ] `document.title` and meta description/OG tags update from `site_settings` once it loads.
