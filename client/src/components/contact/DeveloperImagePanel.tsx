import { useState, type MouseEvent } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useIsCoarsePointer } from '@/hooks/useIsCoarsePointer';
import { FloatingBadge } from './FloatingBadge';

interface DeveloperImagePanelProps {
  name: string;
  title: string;
  imageUrl: string | null;
}

const CORNER_BADGES = [
  { label: '</>', className: '-left-4 top-8 md:-left-6', depth: 14, idleDelay: 0, revealDelay: 0.55 },
  { label: '{ }', className: '-right-3 top-20 md:-right-5', depth: 10, idleDelay: 0.4, revealDelay: 0.7 },
  { label: '01', className: 'left-6 -top-4', depth: 18, idleDelay: 0.8, revealDelay: 0.85 },
  { label: 'BUILD', className: '-right-4 bottom-24 md:-right-8', depth: 8, idleDelay: 1.1, revealDelay: 1.0 },
  { label: 'CREATE', className: '-left-6 bottom-10 md:-left-10', depth: 12, idleDelay: 1.5, revealDelay: 1.15 },
];

export function DeveloperImagePanel({ name, title, imageUrl }: DeveloperImagePanelProps) {
  const isCoarsePointer = useIsCoarsePointer();
  const [hovering, setHovering] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 150, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 150, damping: 20 });
  const rotateX = useTransform(springY, [-0.5, 0.5], [7, -7]);
  const rotateY = useTransform(springX, [-0.5, 0.5], [-7, 7]);
  const glowX = useTransform(springX, [-0.5, 0.5], ['15%', '85%']);
  const glowY = useTransform(springY, [-0.5, 0.5], ['15%', '85%']);
  const glowBackground = useMotionTemplate`radial-gradient(circle at ${glowX} ${glowY}, rgb(var(--accent) / 0.35), transparent 65%)`;

  function handleMouseMove(event: MouseEvent<HTMLDivElement>) {
    if (isCoarsePointer) return;
    const rect = event.currentTarget.getBoundingClientRect();
    mouseX.set((event.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((event.clientY - rect.top) / rect.height - 0.5);
  }

  function handleMouseLeave() {
    mouseX.set(0);
    mouseY.set(0);
    setHovering(false);
  }

  return (
    <div className="relative mx-auto w-full max-w-md px-6 lg:mx-0 lg:px-10">
      {/* Ambient glow behind the whole composition; follows the cursor on desktop. */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-8 -z-10 rounded-[2.5rem] blur-3xl"
        style={{ background: glowBackground }}
      />

      <motion.div
        onMouseMove={handleMouseMove}
        onMouseEnter={() => !isCoarsePointer && setHovering(true)}
        onMouseLeave={handleMouseLeave}
        style={{ perspective: 1200 }}
        className="relative"
      >
        {/* Reveal mask: clips inward-to-outward on scroll-in, independent of the
            image's own scale animation below so the two don't fight visually. */}
        <motion.div
          initial={{ clipPath: 'inset(6% round 28px)' }}
          whileInView={{ clipPath: 'inset(0% round 28px)' }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="relative aspect-[4/5] overflow-hidden rounded-[28px] border border-border shadow-2xl"
        >
          <motion.div
            style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
            className="h-full w-full"
          >
            {imageUrl ? (
              <motion.img
                src={imageUrl}
                alt={`${name}, ${title}`}
                initial={{ scale: 1.08, filter: 'saturate(0.85) brightness(1)' }}
                whileInView={{ scale: 1 }}
                whileHover={!isCoarsePointer ? { filter: 'saturate(0.9) brightness(1.08)' } : undefined}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                className="h-full w-full object-cover"
              />
            ) : (
              // Placeholder — clearly marked in source for future replacement.
              // Swap automatically once a real photo is uploaded via /admin/profile
              // (Profile.profileImageUrl becomes non-null and this branch stops rendering).
              <motion.div
                initial={{ scale: 1.08 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                className="grain relative flex h-full w-full items-center justify-center bg-gradient-to-br from-bg-surface via-bg to-bg-surface"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-[0.06]"
                  style={{
                    backgroundImage:
                      'linear-gradient(rgb(var(--fg)) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--fg)) 1px, transparent 1px)',
                    backgroundSize: '32px 32px',
                  }}
                />
                <span className="relative font-heading text-[7rem] font-semibold text-fg/10 sm:text-[9rem]" aria-hidden="true">
                  PP
                </span>
                <span className="sr-only">Photo placeholder for {name}</span>
              </motion.div>
            )}

            {/* Gradient overlay — fades in on reveal, thins slightly on hover so the
                image can "brighten" without the caption text losing contrast. */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0.9 }}
              whileInView={{ opacity: 0.75 }}
              animate={hovering ? { opacity: 0.55 } : undefined}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8 }}
              className="absolute inset-0 bg-gradient-to-t from-bg via-bg/20 to-transparent"
            />
          </motion.div>

          {/* Name / role caption, per the composition's bottom-anchored label. */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-x-0 bottom-0 p-6"
          >
            <p className="font-heading text-xl font-semibold tracking-tight text-fg">{name}</p>
            <p className="text-sm text-fg-muted">{title}</p>
          </motion.div>

          {/* Floating label, top of the frame. */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="absolute left-6 top-6 rounded-full border border-border bg-bg-surface/60 px-3 py-1.5 text-[0.65rem] font-medium uppercase tracking-[0.15em] text-fg-muted backdrop-blur"
          >
            Building digital experiences
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Second floating label, tech stack — sits just outside the frame's lower edge. */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, delay: 1.3 }}
        className="relative z-10 mx-auto -mt-6 w-fit rounded-full border border-border bg-bg-surface/80 px-4 py-2 text-xs text-fg-muted shadow-lg backdrop-blur"
      >
        React <span className="text-accent">•</span> Next.js <span className="text-accent">•</span> Spring Boot
      </motion.div>

      {CORNER_BADGES.map((badge) => (
        <FloatingBadge key={badge.label} mouseX={springX} mouseY={springY} {...badge} />
      ))}
    </div>
  );
}
