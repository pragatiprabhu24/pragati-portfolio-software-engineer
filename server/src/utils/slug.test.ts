import { describe, it, expect } from 'vitest';
import { slugify } from './slug.js';

describe('slugify', () => {
  it('lowercases and hyphenates', () => {
    expect(slugify('Hospital Management System')).toBe('hospital-management-system');
  });

  it('strips non-alphanumeric characters', () => {
    expect(slugify('GenAI Playground!')).toBe('genai-playground');
  });
});
