import { Container } from '@/components/Container';
import { useExperiences } from '@/api/experiences';
import { ExperienceBackground } from '@/components/experience-journey/ExperienceBackground';
import { JourneyHeader } from '@/components/experience-journey/JourneyHeader';
import { ExperienceTimeline } from '@/components/experience-journey/ExperienceTimeline';

export function Experience() {
  const { data: experiences = [] } = useExperiences();

  // The CMS stores experiences newest-first (sortOrder, for list-style admin
  // views) — this timeline reads top-to-bottom as career progression, so it
  // needs oldest-first regardless of how sortOrder is set.
  const chronological = [...experiences].sort((a, b) => a.startDate.localeCompare(b.startDate));

  return (
    <section id="experience" className="relative overflow-hidden py-28 md:py-36">
      <ExperienceBackground />
      <Container className="flex flex-col gap-16 md:gap-20">
        <JourneyHeader />
        <ExperienceTimeline experiences={chronological} />
      </Container>
    </section>
  );
}
