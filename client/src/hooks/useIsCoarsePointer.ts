const QUERY = '(pointer: coarse)';

// Touch/coarse-pointer devices (checked once, not reactively — a pointer
// type doesn't change mid-session) get the plain entrance animation only;
// mouse-tracked effects (parallax tilt, cursor-following glow) are desktop-only.
export function useIsCoarsePointer(): boolean {
  return typeof window !== 'undefined' && window.matchMedia(QUERY).matches;
}
