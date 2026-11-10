import { useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useIsCoarsePointer } from '@/hooks/useIsCoarsePointer';
import { UniverseCore } from './UniverseCore';
import { OrbitRing } from './OrbitRing';
import { ConnectionLine } from './ConnectionLine';
import { SkillTooltip } from './SkillTooltip';
import { CategoryLabelList } from './CategoryLabelList';
import { buildOrbitRings } from './techUniverseLayout';
import type { Skill } from '@/types';

interface TechUniverseProps {
  skills: Skill[];
  handle: string;
  title: string;
}

interface ActiveState {
  skill: Skill;
  point: { x: number; y: number };
}

export function TechUniverse({ skills, handle, title }: TechUniverseProps) {
  const reducedMotion = useReducedMotion();
  const isCoarsePointer = useIsCoarsePointer();
  const containerRef = useRef<HTMLDivElement>(null);
  const rings = useMemo(() => buildOrbitRings(skills), [skills]);
  const [active, setActive] = useState<ActiveState | null>(null);
  const [center, setCenter] = useState({ x: 0, y: 0 });

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 60, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 60, damping: 20 });

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (isCoarsePointer || reducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(relX * 16);
    mouseY.set(relY * 16);
  }

  function handlePointerLeave() {
    mouseX.set(0);
    mouseY.set(0);
  }

  function handleActivate(skill: Skill, element: HTMLElement) {
    const container = containerRef.current;
    if (!container) return;
    const containerRect = container.getBoundingClientRect();
    const nodeRect = element.getBoundingClientRect();
    setActive({
      skill,
      point: {
        x: nodeRect.left + nodeRect.width / 2 - containerRect.left,
        y: nodeRect.top + nodeRect.height / 2 - containerRect.top,
      },
    });
    setCenter({ x: containerRect.width / 2, y: containerRect.height / 2 });
  }

  function handleDeactivate() {
    setActive(null);
  }

  if (rings.length === 0) return null;

  const outerRadius = rings[rings.length - 1]?.radius ?? 0;
  const size = outerRadius * 2 + 96;

  return (
    <div
      className="relative mx-auto hidden items-center justify-center lg:flex"
      style={{ width: size, height: size }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <motion.div ref={containerRef} className="relative h-full w-full" style={{ x: springX, y: springY }}>
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <UniverseCore handle={handle} title={title} reducedMotion={reducedMotion} />
        </div>

        {rings.map((ring, i) => (
          <OrbitRing
            key={ring.category}
            ring={ring}
            reducedMotion={reducedMotion}
            activeSkillId={active?.skill.id ?? null}
            ringDelay={i * 0.15}
            onActivate={handleActivate}
            onDeactivate={handleDeactivate}
          />
        ))}

        <CategoryLabelList rings={rings} />

        <AnimatePresence>{active && <ConnectionLine key="line" from={active.point} to={center} />}</AnimatePresence>
        <AnimatePresence>
          {active && <SkillTooltip key={active.skill.id} skill={active.skill} point={active.point} />}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
