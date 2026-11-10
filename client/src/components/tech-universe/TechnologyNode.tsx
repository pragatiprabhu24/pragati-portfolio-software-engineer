import { useRef } from 'react';
import { motion } from 'framer-motion';
import { getSkillIcon } from './skillIcon';
import type { Skill } from '@/types';

interface TechnologyNodeProps {
  skill: Skill;
  angleDeg: number;
  radius: number;
  durationSeconds: number;
  reducedMotion: boolean;
  paused: boolean;
  isActive: boolean;
  flightDelay: number;
  onActivate: (skill: Skill, element: HTMLElement) => void;
  onDeactivate: () => void;
}

export function TechnologyNode({
  skill,
  angleDeg,
  radius,
  durationSeconds,
  reducedMotion,
  paused,
  isActive,
  flightDelay,
  onActivate,
  onDeactivate,
}: TechnologyNodeProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { Icon, color } = getSkillIcon(skill);

  // Counter-rotation cancels both this node's static placement angle and the
  // ring's own live spin, so the icon/label never visually rotates — see
  // techUniverseLayout for the angle math this depends on. Kept on its own
  // plain (non-motion) element: a CSS @keyframes animation and Framer
  // Motion's own inline `transform` both fight for the same style property
  // when placed on one node, so the counter-spin and the entrance animation
  // below live on separate nested elements instead.
  const counterStyle = reducedMotion
    ? { transform: `rotate(${-angleDeg}deg)` }
    : {
        animationDuration: `${durationSeconds}s`,
        animationDelay: `${-(angleDeg / 360) * durationSeconds}s`,
        animationPlayState: paused ? ('paused' as const) : ('running' as const),
      };

  return (
    <div
      className="absolute left-1/2 top-1/2 h-0 w-0"
      style={{ transform: `rotate(${angleDeg}deg) translateX(${radius}px)` }}
    >
      <div className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2">
        <div className={reducedMotion ? undefined : 'animate-orbit-spin-reverse'} style={counterStyle}>
          <motion.div
            initial={reducedMotion ? undefined : { opacity: 0, scale: 0.3 }}
            whileInView={reducedMotion ? undefined : { opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: flightDelay, ease: [0.16, 1, 0.3, 1] }}
          >
            <button
              ref={buttonRef}
              type="button"
              onMouseEnter={() => buttonRef.current && onActivate(skill, buttonRef.current)}
              onMouseLeave={onDeactivate}
              onFocus={() => buttonRef.current && onActivate(skill, buttonRef.current)}
              onBlur={onDeactivate}
              data-cursor="hover"
              aria-label={`${skill.name}, ${skill.category}`}
              className={`flex flex-col items-center gap-1 rounded-full p-1.5 transition-transform duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg ${
                isActive ? 'scale-125' : 'scale-100'
              }`}
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-sm transition-all duration-200 sm:h-11 sm:w-11 ${
                  isActive
                    ? 'border-accent bg-accent/15 text-accent shadow-[0_0_18px_rgb(var(--accent)/0.6)]'
                    : 'border-border bg-bg-surface/70 text-fg-muted'
                }`}
              >
                <Icon size={16} color={color} className="sm:hidden" aria-hidden="true" />
                <Icon size={18} color={color} className="hidden sm:block" aria-hidden="true" />
              </span>
              <span
                className={`whitespace-nowrap text-[0.6rem] font-medium transition-colors duration-200 ${
                  isActive ? 'text-accent' : 'text-fg-muted/0'
                }`}
              >
                {isActive ? skill.name : ''}
              </span>
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
