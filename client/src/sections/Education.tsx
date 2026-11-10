import { useEducation } from '@/api/education';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { EducationBackground } from '@/components/education-journey/EducationBackground';
import { EducationHeading } from '@/components/education-journey/EducationHeading';
import { EducationTimeline } from '@/components/education-journey/EducationTimeline';
import { MobileEducationList } from '@/components/education-journey/MobileEducationList';
import { LearningTransition } from '@/components/education-journey/LearningTransition';
import { SkillsConnection } from '@/components/education-journey/SkillsConnection';
import { JourneyContinues } from '@/components/education-journey/JourneyContinues';

export function Education() {
  const { data: education = [] } = useEducation();
  const reducedMotion = useReducedMotion();

  if (education.length === 0) return null;

  return (
    <section id="education" className="relative overflow-hidden py-32">
      <EducationBackground reducedMotion={reducedMotion} />

      <div className="mb-20">
        <EducationHeading />
      </div>

      <div className="px-6">
        <EducationTimeline education={education} reducedMotion={reducedMotion} />
        <MobileEducationList education={education} reducedMotion={reducedMotion} />
      </div>

      <div className="mt-28">
        <LearningTransition />
      </div>

      <div className="mt-24">
        <SkillsConnection />
      </div>

      <div className="mt-24">
        <JourneyContinues />
      </div>
    </section>
  );
}
