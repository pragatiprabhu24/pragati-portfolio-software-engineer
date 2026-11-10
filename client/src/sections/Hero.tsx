import { Container } from '@/components/Container';
import { useProfile } from '@/api/profile';
import { AmbientBackground } from '@/components/hero-workstation/AmbientBackground';
import { HeroIntro } from '@/components/hero-workstation/HeroIntro';
import { DeveloperWorkspace } from '@/components/hero-workstation/DeveloperWorkspace';

export function Hero() {
  const { data: profile } = useProfile();
  const name = profile?.name ?? 'Pragati Prabhu';
  const title = profile?.title ?? 'Full Stack Developer';

  return (
    <section id="home" className="relative flex min-h-screen flex-col justify-center overflow-hidden py-24">
      <AmbientBackground />
      <Container size="default" className="flex flex-col gap-16">
        <HeroIntro name={name} title={title} />
        <DeveloperWorkspace />
      </Container>
    </section>
  );
}
