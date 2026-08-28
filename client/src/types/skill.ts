export type SkillLevel = 'familiar' | 'proficient' | 'advanced';

export interface Skill {
  id: number;
  name: string;
  category: string;
  level: SkillLevel;
  icon: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}
