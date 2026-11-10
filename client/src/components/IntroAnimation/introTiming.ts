// Every NEW phase this plan adds (photo frame forming/revealing, when to
// bring in the existing name animation, the outro before the intro closes).
// Deliberately does NOT duplicate IntroAnimation.tsx's own internal timing —
// LoadingScreen reacts to that component's own onComplete callback instead
// of computing a parallel total, so the two can never drift out of sync.
export interface IntroTiming {
  /** Glass frame assembles, scanning ring starts. */
  frameFormMs: number;
  /** Photo blur-to-sharp reveal duration, once the frame has formed. */
  photoRevealMs: number;
  /** When to mount the existing (unmodified) name animation, from t=0. */
  nameStartDelayMs: number;
  /** Final photo-settles-and-fades outro, after the name animation completes. */
  outroMs: number;
}

export const FULL_MOTION_TIMING: IntroTiming = {
  frameFormMs: 500,
  photoRevealMs: 700,
  nameStartDelayMs: 900,
  outroMs: 250,
};

export const REDUCED_MOTION_TIMING: IntroTiming = {
  frameFormMs: 0,
  photoRevealMs: 150,
  nameStartDelayMs: 150,
  outroMs: 150,
};

export function getIntroTiming(reducedMotion: boolean): IntroTiming {
  return reducedMotion ? REDUCED_MOTION_TIMING : FULL_MOTION_TIMING;
}
