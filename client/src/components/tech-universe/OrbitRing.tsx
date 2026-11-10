import { motion } from 'framer-motion';
import { TechnologyNode } from './TechnologyNode';
import { positionSkillsOnRing, type OrbitRingConfig } from './techUniverseLayout';
import type { Skill } from '@/types';

interface OrbitRingProps {
  ring: OrbitRingConfig;
  reducedMotion: boolean;
  activeSkillId: number | null;
  ringDelay: number;
  onActivate: (skill: Skill, element: HTMLElement) => void;
  onDeactivate: () => void;
}

export function OrbitRing({ ring, reducedMotion, activeSkillId, ringDelay, onActivate, onDeactivate }: OrbitRingProps) {
  const positioned = positionSkillsOnRing(ring.skills);
  const pausedForThisRing = ring.skills.some((s) => s.id === activeSkillId);
  const size = ring.radius * 2;

  return (
    <>
      {/* Faint ring outline, draws itself in on scroll-in. */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.85 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.8, delay: ringDelay, ease: [0.16, 1, 0.3, 1] }}
        className="absolute left-1/2 top-1/2 rounded-full border border-accent/10"
        style={{ width: size, height: size, marginLeft: -ring.radius, marginTop: -ring.radius }}
      />

      <div
        className={`absolute left-1/2 top-1/2 ${reducedMotion ? '' : 'animate-orbit-spin'}`}
        style={{
          animationDuration: `${ring.durationSeconds}s`,
          animationPlayState: pausedForThisRing ? 'paused' : 'running',
        }}
      >
        {positioned.map(({ skill, angleDeg }, i) => (
          <TechnologyNode
            key={skill.id}
            skill={skill}
            angleDeg={angleDeg}
            radius={ring.radius}
            durationSeconds={ring.durationSeconds}
            reducedMotion={reducedMotion}
            paused={pausedForThisRing}
            isActive={skill.id === activeSkillId}
            flightDelay={ringDelay + 0.15 + i * 0.05}
            onActivate={onActivate}
            onDeactivate={onDeactivate}
          />
        ))}
      </div>
    </>
  );
}
