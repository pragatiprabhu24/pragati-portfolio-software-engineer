import { Container } from '@/components/Container';
import { SectionHeading } from '@/components/SectionHeading';
import { Reveal } from '@/components/Reveal';
import { SkillTag } from '@/components/SkillTag';
import { useSkills } from '@/api/skills';
import { groupSkillsByCategory } from './groupSkillsByCategory';

export function Skills() {
  const { data: skills = [] } = useSkills();
  const groups = groupSkillsByCategory(skills);

  return (
    <section id="skills" className="py-32">
      <Container>
        <Reveal>
          <SectionHeading eyebrow="Skills" title="The stack I build with." />
        </Reveal>
        <div className="mt-16 space-y-10">
          {groups.map((group) => (
            <Reveal key={group.category}>
              <p className="mb-4 text-xs font-medium uppercase tracking-[0.2em] text-fg-muted">{group.category}</p>
              <div className="flex flex-wrap gap-3">
                {group.skills.map((skill) => (
                  <SkillTag key={skill.id} skill={skill} />
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
