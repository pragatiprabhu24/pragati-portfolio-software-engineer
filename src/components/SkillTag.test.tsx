import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SkillTag } from './SkillTag';
import type { Skill } from '@/types';

const baseSkill: Skill = {
  id: 1,
  name: 'React.js',
  category: 'Frontend',
  level: 'advanced',
  icon: 'code',
  sortOrder: 0,
  createdAt: '',
  updatedAt: '',
};

describe('SkillTag', () => {
  it('renders the skill name', () => {
    render(<SkillTag skill={baseSkill} />);
    expect(screen.getByText('React.js')).toBeInTheDocument();
  });

  it('falls back to a default icon for an unknown icon name', () => {
    render(<SkillTag skill={{ ...baseSkill, icon: 'not-a-real-icon' }} />);
    expect(screen.getByText('React.js')).toBeInTheDocument();
  });
});
