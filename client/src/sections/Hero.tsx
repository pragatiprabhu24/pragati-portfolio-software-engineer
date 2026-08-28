import { useEffect, useRef } from 'react';
import { Container } from '@/components/Container';
import { AnimatedText } from '@/components/AnimatedText';
import { MagneticButton } from '@/components/MagneticButton';
import { useProfile } from '@/api/profile';
import { useSettings } from '@/api/settings';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap, registerGsap } from '@/animations/gsap';

const FLOW_STAGES = ['Frontend', 'APIs', 'Systems', 'AI'];

export function Hero() {
  const { data: profile } = useProfile();
  const { data: settings } = useSettings();
  const reducedMotion = useReducedMotion();
  const flowRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = flowRef.current;
    if (!svg || reducedMotion) return;

    registerGsap();
    const nodes = svg.querySelectorAll('[data-flow-node]');
    const lines = svg.querySelectorAll('[data-flow-line]');

    lines.forEach((line) => {
      const length = (line as SVGPathElement).getTotalLength();
      gsap.set(line, { strokeDasharray: length, strokeDashoffset: length });
    });

    const timeline = gsap.timeline({ delay: 0.6 });
    timeline
      .to(nodes, { opacity: 1, scale: 1, duration: 0.4, stagger: 0.15, ease: 'back.out(1.7)' }, 0)
      .to(lines, { strokeDashoffset: 0, duration: 0.5, stagger: 0.15, ease: 'power2.out' }, 0.2);

    return () => {
      timeline.kill();
    };
  }, [reducedMotion]);

  const headline = settings?.heroHeadline || profile?.name || 'Pragati Prabhu';
  const subtext = settings?.heroSubtext || profile?.intro || '';
  // Local const (rather than `profile.resumeUrl` inline) so the `resumeUrl && (...)` guard
  // below narrows it to `string` inside the onClick closure too — TS doesn't retain narrowing
  // of a nullable object property across a nested function boundary, only of a const binding.
  const resumeUrl = profile?.resumeUrl;

  return (
    <section id="home" className="flex min-h-screen flex-col justify-center py-32">
      <Container>
        <p className="mb-4 text-sm uppercase tracking-[0.2em] text-accent">{profile?.title || 'Full Stack Developer'}</p>
        <AnimatedText as="h1" className="font-heading text-6xl font-semibold leading-[1.05] text-fg md:text-8xl">
          {headline}
        </AnimatedText>
        {subtext && <p className="mt-8 max-w-xl text-lg leading-relaxed text-fg-muted">{subtext}</p>}

        <div className="mt-10 flex flex-wrap gap-4">
          {resumeUrl && (
            <MagneticButton variant="primary" onClick={() => window.open(resumeUrl, '_blank', 'noopener')}>
              Download Resume
            </MagneticButton>
          )}
          <MagneticButton variant="secondary" onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}>
            Get in touch
          </MagneticButton>
        </div>

        <svg
          ref={flowRef}
          viewBox="0 0 640 80"
          className="mt-24 w-full max-w-2xl"
          role="img"
          aria-label="Development flow: Frontend to APIs to Systems to AI"
        >
          {FLOW_STAGES.slice(0, -1).map((_, index) => (
            <path
              key={index}
              data-flow-line
              d={`M ${80 + index * 160} 40 L ${240 + index * 160} 40`}
              stroke="var(--accent)"
              strokeWidth={1.5}
              fill="none"
            />
          ))}
          {FLOW_STAGES.map((stage, index) => (
            <g key={stage} data-flow-node style={{ opacity: reducedMotion ? 1 : 0, transformOrigin: 'center', transform: reducedMotion ? 'scale(1)' : 'scale(0.6)' }}>
              <circle cx={80 + index * 160} cy={40} r={28} fill="var(--bg-surface)" stroke="var(--accent)" strokeWidth={1.5} />
              <text x={80 + index * 160} y={44} textAnchor="middle" fontSize={14} fill="var(--fg)">
                {stage}
              </text>
            </g>
          ))}
        </svg>
      </Container>
    </section>
  );
}
