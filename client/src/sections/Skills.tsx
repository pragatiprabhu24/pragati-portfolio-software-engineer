import { useProfile } from '@/api/profile';
import { useSkills } from '@/api/skills';
import { TechUniverseBackground } from '@/components/tech-universe/TechUniverseBackground';
import { TechUniverseHeading } from '@/components/tech-universe/TechUniverseHeading';
import { TechUniverse } from '@/components/tech-universe/TechUniverse';
import { MobileSkillsView } from '@/components/tech-universe/MobileSkillsView';
import { SkillExplorer } from '@/components/tech-universe/SkillExplorer';
import { TechMarquee } from '@/components/tech-universe/TechMarquee';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function Skills() {
  const { data: skills = [] } = useSkills();
  const { data: profile } = useProfile();
  const reducedMotion = useReducedMotion();

  if (skills.length === 0) return null;

  const firstName = profile?.name.split(' ')[0] ?? 'PRAGATI';
  const handle = `${firstName.toUpperCase()}.DEV`;
  const title = profile?.title ?? 'Full Stack Developer';

  return (
    <section id="skills" className="relative overflow-hidden py-32">
      <TechUniverseBackground reducedMotion={reducedMotion} />

      <div className="mb-20">
        <TechUniverseHeading />
      </div>

      <div className="px-6">
        <TechUniverse skills={skills} handle={handle} title={title} />
        <MobileSkillsView skills={skills} handle={handle} title={title} />
      </div>

      <div className="mt-24">
        <SkillExplorer skills={skills} />
      </div>

      <div className="mt-16">
        <TechMarquee skills={skills} />
      </div>
    </section>
  );
}
