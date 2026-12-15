import { useState, type MouseEvent } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useIsCoarsePointer } from '@/hooks/useIsCoarsePointer';
import { asArray } from '@/api/utils';
import { resolveProjectCover } from '@/config/projectImages';
import { projectCardId } from './projectCardId';
import type { Project } from '@/types';

interface ProjectCardProps {
  project: Project;
  index: number;
  featured: boolean;
  reducedMotion: boolean;
  onOpen: (project: Project) => void;
}

const MAX_TECH = 4;
const MAX_TECH_FEATURED = 8;

export function ProjectCard({ project, index, featured, reducedMotion, onOpen }: ProjectCardProps) {
  const isCoarsePointer = useIsCoarsePointer();
  const interactive = !isCoarsePointer && !reducedMotion;
  const [hovering, setHovering] = useState(false);
  const cover = resolveProjectCover(project);
  const technologies = asArray<string>(project.technologies);
  const maxTech = featured ? MAX_TECH_FEATURED : MAX_TECH;

  // Cursor-driven tilt + glow (fine pointers only).
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const springX = useSpring(mouseX, { stiffness: 160, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 160, damping: 20 });
  const rotateX = useTransform(springY, [0, 1], [4, -4]);
  const rotateY = useTransform(springX, [0, 1], [-4, 4]);
  const glowX = useTransform(springX, (v) => `${v * 100}%`);
  const glowY = useTransform(springY, (v) => `${v * 100}%`);
  const glow = useMotionTemplate`radial-gradient(420px circle at ${glowX} ${glowY}, rgb(var(--accent) / 0.16), transparent 70%)`;

  function handleMouseMove(event: MouseEvent<HTMLElement>) {
    if (!interactive) return;
    const rect = event.currentTarget.getBoundingClientRect();
    mouseX.set((event.clientX - rect.left) / rect.width);
    mouseY.set((event.clientY - rect.top) / rect.height);
  }

  function handleMouseLeave() {
    mouseX.set(0.5);
    mouseY.set(0.5);
    setHovering(false);
  }

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    // Let modifier-clicks (new tab/window) behave like a normal link.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    onOpen(project);
  }

  return (
    <motion.div
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      style={{ perspective: 1400 }}
      className={featured ? 'md:col-span-2' : undefined}
    >
      <motion.a
        id={projectCardId(project.slug)}
        href={`/projects/${project.slug}`}
        onClick={handleClick}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => interactive && setHovering(true)}
        onMouseLeave={handleMouseLeave}
        data-cursor="hover"
        aria-label={`Open case study: ${project.name}`}
        style={interactive ? { rotateX, rotateY, transformStyle: 'preserve-3d' } : undefined}
        className={`group relative flex h-full flex-col overflow-hidden rounded-3xl ${featured ? 'lg:flex-row' : ''} border border-accent/15 bg-bg-surface/60 backdrop-blur-md transition-[border-color,box-shadow] duration-500 hover:border-accent/45 hover:shadow-[0_30px_80px_rgb(var(--accent)/0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent`}
      >
        {/* Cursor-following glow. */}
        {interactive && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            style={{ background: glow }}
          />
        )}

        {/* Cover in a mini browser frame. */}
        <div className={`relative flex flex-col ${featured ? 'lg:w-[60%] lg:shrink-0 lg:border-r lg:border-border/60' : ''}`}>
          <div className="flex items-center gap-2 border-b border-border/60 bg-bg-surface/90 px-4 py-2.5" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
            <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
            <span className="h-2 w-2 rounded-full bg-[#28c840]" />
            <span className="ml-2 truncate font-mono text-[0.65rem] text-fg-muted/70">{project.slug}.dev</span>
          </div>
          <div className="relative aspect-[16/10] overflow-hidden">
            {cover ? (
              <img
                src={cover}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-[1200ms] ease-out group-hover:scale-[1.06]"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-bg-surface via-bg to-bg-surface">
                <span className="px-6 text-center font-heading text-2xl font-semibold text-fg/15">{project.name}</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-bg/70 via-transparent to-transparent" aria-hidden="true" />
            <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/40 px-2.5 py-1 font-mono text-[0.65rem] text-white/85 backdrop-blur-md">
              {String(index + 1).padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* Text. */}
        <div className={`relative z-20 flex flex-col ${featured ? 'p-7 lg:flex-1 lg:justify-center lg:p-10' : 'p-6'}`}>
          <span className="w-fit rounded-full border border-accent/25 bg-accent/5 px-2.5 py-0.5 text-[0.6rem] uppercase tracking-[0.2em] text-accent">
            {project.category}
          </span>
          <h3
            className={`mt-3 font-heading font-bold tracking-tight text-fg ${featured ? 'text-3xl sm:text-4xl' : 'text-xl sm:text-2xl'}`}
          >
            {project.name}
          </h3>
          <p className={`mt-2 text-fg-muted ${featured ? 'text-base' : 'line-clamp-2 text-sm'}`}>{project.description}</p>

          {technologies.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {technologies.slice(0, maxTech).map((tech) => (
                <span key={tech} className="rounded-full border border-border px-2.5 py-0.5 text-[0.7rem] text-fg-muted">
                  {tech}
                </span>
              ))}
              {technologies.length > maxTech && (
                <span className="rounded-full border border-border px-2.5 py-0.5 text-[0.7rem] text-fg-muted/70">
                  +{technologies.length - maxTech}
                </span>
              )}
            </div>
          )}

          <span
            className={`mt-5 flex items-center gap-1.5 text-sm font-semibold text-accent transition-all duration-300 ${
              isCoarsePointer || hovering ? 'translate-x-0 opacity-100' : '-translate-x-2 opacity-0 group-focus-visible:translate-x-0 group-focus-visible:opacity-100'
            }`}
          >
            Open case study
            <ArrowUpRight size={15} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </motion.a>
    </motion.div>
  );
}
