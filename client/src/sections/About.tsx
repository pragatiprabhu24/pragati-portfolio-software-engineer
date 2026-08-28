import { Container } from '@/components/Container';
import { SectionHeading } from '@/components/SectionHeading';
import { Reveal } from '@/components/Reveal';
import { useProfile } from '@/api/profile';
import { useExperiences } from '@/api/experiences';
import { useSkills } from '@/api/skills';
import { computeAboutStats } from './computeAboutStats';

export function About() {
  const { data: profile } = useProfile();
  const { data: experiences = [] } = useExperiences();
  const { data: skills = [] } = useSkills();
  const stats = computeAboutStats(experiences, skills);

  return (
    <section id="about" className="py-32">
      <Container>
        <Reveal>
          <SectionHeading eyebrow="About" title="Building real-world products, end to end." />
        </Reveal>
        {profile && (
          <Reveal y={24} className="mt-8 max-w-2xl">
            <p className="text-lg leading-relaxed text-fg-muted">{profile.aboutText}</p>
          </Reveal>
        )}
        <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-3">
          {stats.map((stat) => (
            <Reveal key={stat.label}>
              <p className="font-heading text-5xl font-semibold text-accent">{stat.value}</p>
              <p className="mt-2 text-sm uppercase tracking-[0.2em] text-fg-muted">{stat.label}</p>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
