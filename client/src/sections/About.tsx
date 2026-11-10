import { Container } from '@/components/Container';
import { useProfile } from '@/api/profile';
import { DnaBackground } from '@/components/about-dna/DnaBackground';
import { DnaHeader } from '@/components/about-dna/DnaHeader';
import { DeveloperDnaGraph } from '@/components/about-dna/DeveloperDnaGraph';
import { EvolutionTimeline } from '@/components/about-dna/EvolutionTimeline';
import { MindsetJourney } from '@/components/about-dna/MindsetJourney';
import { FinalStatement } from '@/components/about-dna/FinalStatement';

export function About() {
  const { data: profile } = useProfile();
  const name = profile?.name ?? 'Pragati Prabhu';
  const title = profile?.title ?? 'Full Stack Developer';

  return (
    <section id="about" className="relative overflow-hidden py-28 md:py-36">
      <DnaBackground />
      <Container className="flex flex-col gap-24 md:gap-32">
        <DnaHeader />
        <DeveloperDnaGraph name={name} title={title} />
        <EvolutionTimeline />
        <MindsetJourney />
        <FinalStatement />
      </Container>
    </section>
  );
}
