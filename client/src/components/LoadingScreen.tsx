import { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useProfile } from '@/api/profile';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { IntroAnimation } from '@/components/IntroAnimation/IntroAnimation';
import { ProfilePhotoReveal } from '@/components/IntroAnimation/ProfilePhotoReveal';
import { getIntroTiming } from '@/components/IntroAnimation/introTiming';
import { resolveProfilePhoto } from '@/config/profilePhoto';

interface LoadingScreenProps {
  onComplete: () => void;
}

// Orchestrates the "identity reveal" sequence: the photo reveal starts
// immediately; the existing (unmodified) name animation mounts fresh after
// a short delay so the name emerges under/around the photo rather than
// replacing it; once that animation's own onComplete fires, a brief
// scale/fade outro plays before the overlay itself unmounts. Hero (with its
// own already-rich background) mounts underneath this overlay the whole
// time — see the backdrop's translucency below.
export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [visible, setVisible] = useState(true);
  const [showName, setShowName] = useState(false);
  const [outro, setOutro] = useState(false);
  const { data: profile } = useProfile();
  const reducedMotion = useReducedMotion();
  const timing = getIntroTiming(reducedMotion);
  const name = profile?.name ?? 'Pragati Prabhu';

  useEffect(() => {
    const nameTimer = setTimeout(() => setShowName(true), timing.nameStartDelayMs);
    return () => clearTimeout(nameTimer);
  }, [timing.nameStartDelayMs]);

  const handleNameComplete = useCallback(() => {
    setOutro(true);
    setTimeout(() => setVisible(false), timing.outroMs);
  }, [timing.outroMs]);

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {visible && (
        <motion.div
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-bg/90 backdrop-blur-sm"
        >
          <motion.div
            animate={outro ? { scale: 0.85, opacity: 0 } : { scale: 1, opacity: 1 }}
            transition={{ duration: timing.outroMs / 1000, ease: [0.4, 0, 0.2, 1] }}
            className="flex flex-col items-center gap-6 px-6"
          >
            <ProfilePhotoReveal name={name} imageUrl={resolveProfilePhoto(profile?.profileImageUrl)} reducedMotion={reducedMotion} />
            {showName && <IntroAnimation onComplete={handleNameComplete} />}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
