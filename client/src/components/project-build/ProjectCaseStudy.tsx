import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useInView, type Variants } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Github, Maximize2, X } from 'lucide-react';
import { asArray } from '@/api/utils';
import { resolveProjectCover, resolveProjectGallery, type ProjectImage } from '@/config/projectImages';
import { BuildModePanel } from './BuildModePanel';
import { projectCardId } from './projectCardId';
import type { Project } from '@/types';

interface ProjectCaseStudyProps {
  project: Project;
  index: number;
  total: number;
  nextProject: Project | null;
  reducedMotion: boolean;
  onClose: () => void;
  onNext: (project: Project) => void;
}

const EASE = [0.16, 1, 0.3, 1] as const;
const MORPH_S = 0.65;
const FOCUSABLE = 'a[href], button, [tabindex]:not([tabindex="-1"])';

// Where the panel morphs from/to: the project's card in the grid. Measured at
// animation time (scroll is locked while open, so it's stable). Falls back
// to a centred, slightly scaled-down panel when the card isn't on the page
// (e.g. landing directly on /projects/:slug before the grid has rendered).
function cardRect(slug: string) {
  const el = document.getElementById(projectCardId(slug));
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width === 0 || r.bottom < 0 || r.top > window.innerHeight) return null;
  return { top: r.top, left: r.left, width: r.width, height: r.height };
}

function morphVariants(reducedMotion: boolean): Variants {
  const full = { top: 0, left: 0, width: '100vw', height: '100vh', borderRadius: 0, opacity: 1 };
  if (reducedMotion) {
    return { from: { ...full, opacity: 0 }, open: { ...full, transition: { duration: 0.2 } }, exit: { ...full, opacity: 0, transition: { duration: 0.2 } } };
  }
  const collapsed = (slug: string) => {
    const r = cardRect(slug);
    return r
      ? { ...r, borderRadius: 24, opacity: 1 }
      : { top: '6vh', left: '6vw', width: '88vw', height: '88vh', borderRadius: 24, opacity: 0 };
  };
  return {
    from: (slug: string) => collapsed(slug),
    open: { ...full, transition: { duration: MORPH_S, ease: EASE } },
    exit: (slug: string) => ({ ...collapsed(slug), transition: { duration: MORPH_S * 0.8, ease: EASE } }),
  };
}

// Inherits the panel's from/open/exit labels: visible while expanding (the
// cover grows out of the card), faded out quickly while collapsing back.
const contentVariants: Variants = {
  from: { opacity: 1 },
  open: { opacity: 1 },
  exit: { opacity: 0, transition: { duration: 0.18 } },
};

const reveal: Variants = {
  hidden: { opacity: 0, y: 28 },
  shown: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay: 0.25 + i * 0.08, ease: EASE } }),
};

export function ProjectCaseStudy({ project, index, total, nextProject, reducedMotion, onClose, onNext }: ProjectCaseStudyProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [lightbox, setLightbox] = useState<ProjectImage | null>(null);
  // The slug the panel should collapse back into — the project currently
  // shown, which can change via "Next project" while the overlay stays open.
  const slugRef = useRef(project.slug);
  slugRef.current = project.slug;

  // Lock page scroll; restore focus + title on close.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousTitle = document.title;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = previousOverflow;
      document.title = previousTitle;
      document.getElementById(projectCardId(slugRef.current))?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    document.title = `${project.name} — Case Study`;
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    setLightbox(null);
  }, [project.slug, project.name]);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      if (lightbox) setLightbox(null);
      else onClose();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightbox, onClose]);

  function trapFocus(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Tab' || !panelRef.current) return;
    const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
    const first = items[0];
    const last = items[items.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  const cover = resolveProjectCover(project);
  const gallery = resolveProjectGallery(project);
  const technologies = asArray<string>(project.technologies);
  const titleId = `case-study-title-${project.slug}`;

  return createPortal(
    <>
      {/* Dimmed, blurred page behind. */}
      <motion.div
        aria-hidden="true"
        className="fixed inset-0 z-[90] bg-bg/60 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35 }}
      />

      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={trapFocus}
        custom={project.slug}
        variants={morphVariants(reducedMotion)}
        initial="from"
        animate="open"
        exit="exit"
        className="fixed z-[91] overflow-hidden border border-accent/15 bg-bg shadow-[0_40px_120px_rgba(0,0,0,0.6)]"
      >
        {/* Fixed full-viewport size, so while the panel morphs it clips this
            content like a window instead of reflowing it into the card's width. */}
        <motion.div
          ref={scrollRef}
          variants={contentVariants}
          className="h-[100vh] w-[100vw] overflow-y-auto overscroll-contain"
          data-lenis-prevent
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={project.slug}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
            >
              {/* ── Hero ─────────────────────────────────────────── */}
              <header className="relative h-[82vh] min-h-[520px] w-full overflow-hidden">
                {cover ? (
                  <motion.img
                    src={cover}
                    alt=""
                    initial={reducedMotion ? false : { scale: 1.15 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 1.4, ease: EASE }}
                    style={{
                      maskImage: 'linear-gradient(to bottom, black 25%, transparent 68%)',
                      WebkitMaskImage: 'linear-gradient(to bottom, black 25%, transparent 68%)',
                    }}
                    className="absolute inset-0 h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-bg-surface via-bg to-bg-surface" />
                )}
                <div className="absolute inset-0 bg-gradient-to-b from-bg/30 via-transparent to-bg" aria-hidden="true" />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-[0.07]"
                  style={{
                    backgroundImage:
                      'linear-gradient(rgb(var(--accent)) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--accent)) 1px, transparent 1px)',
                    backgroundSize: '48px 48px',
                    maskImage: 'linear-gradient(to top, black, transparent 70%)',
                  }}
                />

                <div className="absolute inset-x-0 bottom-0 mx-auto max-w-6xl px-6 pb-12 sm:px-10">
                  <motion.p
                    custom={0}
                    variants={reveal}
                    initial="hidden"
                    animate="shown"
                    className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.3em] text-accent"
                  >
                    <span>
                      {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                    </span>
                    <span className="h-px w-10 bg-accent/50" />
                    <span>{project.category}</span>
                  </motion.p>
                  <motion.h2
                    id={titleId}
                    custom={1}
                    variants={reveal}
                    initial="hidden"
                    animate="shown"
                    className="mt-4 font-heading text-[clamp(2.5rem,7vw,5.5rem)] font-bold leading-[0.95] tracking-tight text-fg"
                  >
                    {project.name}
                  </motion.h2>
                  <motion.p
                    custom={2}
                    variants={reveal}
                    initial="hidden"
                    animate="shown"
                    className="mt-5 max-w-2xl text-lg text-fg-muted sm:text-xl"
                  >
                    {project.description}
                  </motion.p>
                </div>
              </header>

              {/* ── Body ─────────────────────────────────────────── */}
              <div className="mx-auto grid max-w-6xl gap-14 px-6 pb-24 pt-6 sm:px-10 lg:grid-cols-[1fr_300px]">
                <div className="min-w-0 space-y-16">
                  <motion.section custom={3} variants={reveal} initial="hidden" animate="shown">
                    <SectionLabel n="01" label="Overview" />
                    <p className="mt-5 text-lg leading-relaxed text-fg/85">{project.detailedDescription}</p>
                  </motion.section>

                  {gallery.length > 0 && (
                    <motion.section custom={4} variants={reveal} initial="hidden" animate="shown">
                      <SectionLabel n="02" label="Screens" />
                      <div
                        className="mt-5 -mx-6 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-4 sm:-mx-10 sm:px-10"
                        style={gallery.length > 1 ? { maskImage: 'linear-gradient(to right, black 82%, transparent)', WebkitMaskImage: 'linear-gradient(to right, black 82%, transparent)' } : undefined}
                      >
                        {gallery.map((image, i) => (
                          <button
                            key={image.src}
                            type="button"
                            onClick={() => setLightbox(image)}
                            data-cursor="hover"
                            className={`group relative shrink-0 snap-start overflow-hidden rounded-2xl border border-accent/15 bg-bg-surface text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                              gallery.length === 1 ? 'w-full' : 'w-[85%] sm:w-[70%]'
                            }`}
                          >
                            <img
                              src={image.src}
                              alt={image.caption ? `${project.name}: ${image.caption}` : `${project.name} screenshot ${i + 1}`}
                              loading="lazy"
                              className="block aspect-[16/10] w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                            />
                            <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100">
                              <Maximize2 size={14} aria-hidden="true" />
                            </span>
                            {image.caption && (
                              <span className="block border-t border-border/60 px-4 py-3 font-mono text-xs text-fg-muted">
                                {String(i + 1).padStart(2, '0')} — {image.caption}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    </motion.section>
                  )}

                  <motion.section custom={5} variants={reveal} initial="hidden" animate="shown">
                    <SectionLabel n={gallery.length > 0 ? '03' : '02'} label="How it's built" />
                    <BuildTerminal project={project} />
                  </motion.section>
                </div>

                {/* Sticky facts rail. */}
                <motion.aside custom={4} variants={reveal} initial="hidden" animate="shown" className="lg:pt-1">
                  <div className="space-y-8 rounded-3xl border border-accent/15 bg-bg-surface/50 p-6 lg:sticky lg:top-8">
                    {technologies.length > 0 && (
                      <div>
                        <p className="font-mono text-[0.65rem] uppercase tracking-[0.25em] text-fg-muted">Tech stack</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {technologies.map((tech, i) => (
                            <motion.span
                              key={tech}
                              initial={reducedMotion ? false : { opacity: 0, scale: 0.6 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: 0.5 + i * 0.05, type: 'spring', stiffness: 380, damping: 18 }}
                              className="rounded-full border border-accent/25 bg-accent/5 px-3 py-1 text-xs font-medium text-accent"
                            >
                              {tech}
                            </motion.span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div>
                      <p className="font-mono text-[0.65rem] uppercase tracking-[0.25em] text-fg-muted">Category</p>
                      <p className="mt-2 text-fg">{project.category}</p>
                    </div>

                    {(project.liveUrl || project.githubUrl) && (
                      <div className="flex flex-col gap-3">
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            data-cursor="hover"
                            className="group flex items-center justify-between rounded-full bg-accent px-5 py-3 text-sm font-semibold text-bg transition-opacity hover:opacity-90"
                          >
                            Visit live site
                            <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                          </a>
                        )}
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            data-cursor="hover"
                            className="flex items-center justify-between rounded-full border border-border px-5 py-3 text-sm font-medium text-fg transition-colors hover:border-accent/50"
                          >
                            View source
                            <Github size={16} />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </motion.aside>
              </div>

              {/* ── Next project ─────────────────────────────────── */}
              {nextProject && nextProject.slug !== project.slug && (
                <button
                  type="button"
                  onClick={() => onNext(nextProject)}
                  data-cursor="hover"
                  className="group relative block h-72 w-full overflow-hidden border-t border-border text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                >
                  {resolveProjectCover(nextProject) && (
                    <img
                      src={resolveProjectCover(nextProject) ?? undefined}
                      alt=""
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover object-top opacity-25 grayscale transition-all duration-700 group-hover:scale-105 group-hover:opacity-45 group-hover:grayscale-0"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/80 to-bg/30" aria-hidden="true" />
                  <div className="relative mx-auto flex h-full max-w-6xl items-center justify-between gap-6 px-6 sm:px-10">
                    <div>
                      <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">Next project</p>
                      <p className="mt-3 font-heading text-4xl font-bold tracking-tight text-fg sm:text-6xl">{nextProject.name}</p>
                    </div>
                    <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-accent/40 text-accent transition-all duration-500 group-hover:border-accent group-hover:bg-accent group-hover:text-bg">
                      <ArrowRight size={22} className="transition-transform duration-500 group-hover:translate-x-1" />
                    </span>
                  </div>
                </button>
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Close — pinned above the scrolling content. */}
        <motion.button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close case study"
          data-cursor="hover"
          variants={{
            from: { opacity: 0, rotate: -90 },
            open: { opacity: 1, rotate: 0, transition: { delay: reducedMotion ? 0 : MORPH_S * 0.7, duration: 0.4 } },
            exit: { opacity: 0, transition: { duration: 0.1 } },
          }}
          className="absolute right-5 top-5 z-10 flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white backdrop-blur-md transition-colors hover:border-accent hover:bg-accent hover:text-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <X size={20} aria-hidden="true" />
        </motion.button>

        {/* Lightbox. */}
        <AnimatePresence>
          {lightbox && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightbox(null)}
              className="absolute inset-0 z-20 flex cursor-zoom-out flex-col items-center justify-center gap-4 bg-black/85 p-6 backdrop-blur-sm"
            >
              <motion.img
                src={lightbox.src}
                alt={lightbox.caption || project.name}
                initial={{ scale: 0.92 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.95 }}
                transition={{ duration: 0.35, ease: EASE }}
                className="max-h-[85vh] max-w-full rounded-xl shadow-2xl"
              />
              {lightbox.caption && <p className="font-mono text-xs text-white/70">{lightbox.caption}</p>}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>,
    document.body,
  );
}

function SectionLabel({ n, label }: { n: string; label: string }) {
  return (
    <div className="flex items-center gap-4">
      <span className="font-mono text-xs text-accent">{n}</span>
      <h3 className="font-heading text-2xl font-semibold tracking-tight text-fg">{label}</h3>
      <span className="h-px flex-1 bg-gradient-to-r from-border to-transparent" />
    </div>
  );
}

// The animated build terminal, started only once it scrolls into view.
function BuildTerminal({ project }: { project: Project }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  return (
    <div ref={ref} className="mt-5 overflow-hidden rounded-2xl border border-accent/15">
      <div className="flex items-center gap-2 border-b border-border/60 bg-bg-surface px-4 py-2.5" aria-hidden="true">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-2 font-mono text-xs text-fg-muted">~/{project.slug} — zsh</span>
      </div>
      <div className="h-56">{inView ? <BuildModePanel project={project} /> : <div className="h-full bg-[#05070D]" />}</div>
    </div>
  );
}
