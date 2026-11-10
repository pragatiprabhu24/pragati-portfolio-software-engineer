import { useEffect, useState } from 'react';

export type ImagePreloadStatus = 'idle' | 'loading' | 'loaded' | 'error';

// Preloads an image URL off-DOM so a reveal animation (blur -> sharp, a scan
// line, etc.) can gate itself on the browser actually having the pixels,
// rather than animating against a still-downloading or broken <img>.
export function useImagePreload(url: string | null | undefined): ImagePreloadStatus {
  const [status, setStatus] = useState<ImagePreloadStatus>(url ? 'loading' : 'idle');

  useEffect(() => {
    if (!url) {
      setStatus('idle');
      return;
    }
    setStatus('loading');
    const image = new Image();
    let cancelled = false;
    image.onload = () => {
      if (!cancelled) setStatus('loaded');
    };
    image.onerror = () => {
      if (!cancelled) setStatus('error');
    };
    image.src = url;
    return () => {
      cancelled = true;
    };
  }, [url]);

  return status;
}
