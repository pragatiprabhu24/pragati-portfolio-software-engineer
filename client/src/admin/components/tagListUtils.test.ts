import { describe, it, expect } from 'vitest';
import { addTag, removeTag } from './tagListUtils';

describe('addTag', () => {
  it('adds a trimmed non-empty tag', () => {
    expect(addTag(['a'], '  b  ')).toEqual(['a', 'b']);
  });

  it('ignores empty/whitespace-only input', () => {
    expect(addTag(['a'], '   ')).toEqual(['a']);
  });

  it('ignores a duplicate tag', () => {
    expect(addTag(['a', 'b'], 'a')).toEqual(['a', 'b']);
  });
});

describe('removeTag', () => {
  it('removes the matching tag', () => {
    expect(removeTag(['a', 'b', 'c'], 'b')).toEqual(['a', 'c']);
  });

  it('is a no-op when the tag is not present', () => {
    expect(removeTag(['a', 'b'], 'z')).toEqual(['a', 'b']);
  });
});
