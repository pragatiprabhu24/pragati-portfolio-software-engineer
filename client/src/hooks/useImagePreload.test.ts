import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useImagePreload } from './useImagePreload';

describe('useImagePreload', () => {
  let originalImage: typeof Image;

  beforeEach(() => {
    originalImage = global.Image;
  });

  afterEach(() => {
    global.Image = originalImage;
  });

  it('returns idle for a null url', () => {
    const { result } = renderHook(() => useImagePreload(null));
    expect(result.current).toBe('idle');
  });

  it('resolves to loaded when the image loads successfully', async () => {
    class FakeImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_value: string) {
        setTimeout(() => this.onload?.(), 0);
      }
    }
    // @ts-expect-error test stub replacing the global Image constructor
    global.Image = FakeImage;

    const { result } = renderHook(() => useImagePreload('https://example.com/photo.jpg'));
    expect(result.current).toBe('loading');
    await waitFor(() => expect(result.current).toBe('loaded'));
  });

  it('resolves to error when the image fails to load', async () => {
    class FakeImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_value: string) {
        setTimeout(() => this.onerror?.(), 0);
      }
    }
    // @ts-expect-error test stub replacing the global Image constructor
    global.Image = FakeImage;

    const { result } = renderHook(() => useImagePreload('https://example.com/broken.jpg'));
    await waitFor(() => expect(result.current).toBe('error'));
  });
});
