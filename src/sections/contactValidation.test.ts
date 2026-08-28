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
