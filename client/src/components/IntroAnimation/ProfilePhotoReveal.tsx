import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useImagePreload } from '@/hooks/useImagePreload';
import { computeOrbitPositions } from './orbitLayout';
import { getIntroTiming } from './introTiming';
import { TECH_ECOSYSTEM_ICONS } from '@/components/tech-ecosystem/techEcosystemIcons';

interface ProfilePhotoRevealProps {
  name: string;
  imageUrl: string | null | undefined;
  reducedMotion: boolean;
}

// A curated subset of the existing tech-icon pool, in the order the user
// asked for — these orbit the photo briefly as part of the identity reveal,
// never as a skills list (that already exists in the Skills section).
const ORBIT_ICON_IDS = ['react', 'typescript', 'java', 'spring-boot', 'postgresql', 'aws', 'docker', 'git'];
const ORBIT_ICONS = ORBIT_ICON_IDS.map((id) => TECH_ECOSYSTEM_ICONS.find((icon) => icon.id === id)).filter(
  (icon): icon is (typeof TECH_ECOSYSTEM_ICONS)[number] => icon !== undefined,
);

type Phase = 'forming' | 'revealing' | 'settled';

const STATUS_LABELS: Record<Phase, string> = {
  forming: 'INITIALIZING...',
  revealing: 'IDENTITY VERIFIED',
  settled: '',
};

function initials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0] ?? '')
    .join('')
    .toUpperCase();
}

export function ProfilePhotoReveal({ name, imageUrl, reducedMotion }: ProfilePhotoRevealProps) {
  const timing = getIntroTiming(reducedMotion);
  const imageStatus = useImagePreload(imageUrl);
  const [phase, setPhase] = useState<Phase>('forming');

  useEffect(() => {
    const revealTimer = setTimeout(() => setPhase('revealing'), timing.frameFormMs);
    const settleTimer = setTimeout(() => setPhase('settled'), timing.frameFormMs + timing.photoRevealMs);
    return () => {
      clearTimeout(revealTimer);
      clearTimeout(settleTimer);
    };
  }, [timing.frameFormMs, timing.photoRevealMs]);

  // Only show the real photo once BOTH the frame has finished forming AND
  // the browser has actually finished decoding it — a slow network simply
  // keeps the monogram a little longer instead of ever showing a broken or
  // half-loaded image.
  const showPhoto = imageStatus === 'loaded' && phase !== 'forming';
  const orbitPositions = computeOrbitPositions(ORBIT_ICONS.length, 62);

  return (
    <div className="relative flex flex-col items-center gap-4">
      {/* The glass frame — a real, sized box (never a zero-size point), so
          the scanning ring's inset and the orbit icons' percentage
          positions below both resolve against real dimensions. */}
      <div className="relative h-24 w-24 sm:h-32 sm:w-32 lg:h-40 lg:w-40">
        {/* Outer glass ring. */}
        <div className="glass-panel absolute inset-0 rounded-full" aria-hidden="true" />

        {/* Scanning ring — a rotating conic sweep, forming/revealing phases only. */}
        {!reducedMotion && phase !== 'settled' && (
          <motion.div
            aria-hidden="true"
            className="absolute -inset-1 rounded-full"
            style={{
              background: 'conic-gradient(from 0deg, transparent 0%, rgb(var(--accent) / 0.7) 8%, transparent 20%)',
            }}
            animate={{ rotate: 360 }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
          />
        )}

        {/* Inner circular mask holding the photo/monogram — the only element
            with overflow-hidden, so the orbit icons below (a sibling, not a
            child of this) are free to sit just outside the frame's edge. */}
        <div className="absolute inset-[6%] overflow-hidden rounded-full border border-border shadow-2xl">
          {showPhoto && imageUrl ? (
            <motion.img
              src={imageUrl}
              alt={name}
              initial={
                reducedMotion ? { opacity: 0, scale: 0.95 } : { opacity: 0, scale: 0.75, filter: 'blur(15px)' }
              }
              animate={reducedMotion ? { opacity: 1, scale: 1 } : { opacity: 1, scale: 1, filter: 'blur(0px)' }}
              transition={{ duration: reducedMotion ? 0.2 : timing.photoRevealMs / 1000, ease: [0.16, 1, 0.3, 1] }}
              className="h-full w-full object-cover"
            />
          ) : (
            // Mirrors DeveloperImagePanel's own null-photo placeholder —
            // swaps automatically once a real photo is uploaded via
            // /admin/profile (profileImageUrl becomes non-null).
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-bg-surface via-bg to-bg-surface">
              <span className="font-heading text-2xl font-semibold text-fg/20 sm:text-3xl" aria-hidden="true">
                {initials(name)}
              </span>
            </div>
          )}

          {/* Light sweep across the photo. */}
          {!reducedMotion && phase === 'revealing' && (
            <motion.div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background: 'linear-gradient(115deg, transparent 35%, rgb(255 255 255 / 0.25) 50%, transparent 65%)',
              }}
              initial={{ x: '-120%' }}
              animate={{ x: '120%' }}
              transition={{ duration: 0.9, ease: 'easeInOut' }}
            />
          )}
        </div>

        {/* Orbiting technology icons — see the file-level note above on why
            this must be a real-sized sibling, not a zero-size point.
            Alternating icons hide below `sm` for the mobile "fewer icons"
            requirement. */}
        {!reducedMotion && phase !== 'settled' && (
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            {ORBIT_ICONS.map((icon, i) => {
              const point = orbitPositions[i];
              if (!point) return null;
              return (
                <motion.div
                  key={icon.id}
                  className={`absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-bg-surface/60 text-fg-muted/70 backdrop-blur-sm sm:h-7 sm:w-7 ${
                    i % 2 === 1 ? 'hidden sm:flex' : 'flex'
                  }`}
                  style={{ left: `${50 + point.xPercent}%`, top: `${50 + point.yPercent}%` }}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: phase === 'revealing' ? 1 : 0, scale: 1, rotate: [0, 6, -6, 0] }}
                  transition={{
                    opacity: { duration: 0.4 },
                    rotate: { duration: 3, repeat: Infinity, ease: 'easeInOut', delay: i * 0.2 },
                  }}
                >
                  <icon.Icon size={12} aria-hidden="true" />
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Tiny status label. */}
      <p className="h-4 font-mono text-[0.6rem] uppercase tracking-[0.25em] text-fg-muted/70" aria-live="polite">
        {STATUS_LABELS[phase]}
      </p>
    </div>
  );
}
