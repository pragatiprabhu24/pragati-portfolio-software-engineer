import { useReducedMotion } from '@/hooks/useReducedMotion';
import { LearningArchBackground } from '@/components/learning-architecture/LearningArchBackground';
import { LearningHero } from '@/components/learning-architecture/LearningHero';
import { LearningJourney } from '@/components/learning-architecture/LearningJourney';
import { LearningStats } from '@/components/learning-architecture/LearningStats';
import { SkillFlow } from '@/components/learning-architecture/SkillFlow';
import { FullStackBridge } from '@/components/learning-architecture/FullStackBridge';

export function CoursesLearning() {
  const reducedMotion = useReducedMotion();

  return (
    <section id="courses" className="relative overflow-hidden py-32">
      <LearningArchBackground reducedMotion={reducedMotion} />

      <div className="mb-20">
        <LearningHero />
      </div>

      <div className="mb-24">
        <LearningJourney reducedMotion={reducedMotion} />
      </div>

      <div className="mb-24">
        <LearningStats />
      </div>

      <div className="mb-24">
        <SkillFlow />
      </div>

      <FullStackBridge reducedMotion={reducedMotion} />
    </section>
  );
}
