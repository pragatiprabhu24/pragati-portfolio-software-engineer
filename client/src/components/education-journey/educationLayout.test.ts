import { describe, expect, it } from 'vitest';
import { buildPathGeometry, formatEducationRange, getEducationIcon } from './educationLayout';
import { Code2, GraduationCap, School } from 'lucide-react';
import type { Education } from '@/types';

function makeEntry(overrides: Partial<Education>): Education {
  return {
    id: 1,
    institution: 'Some Institution',
    degree: 'Bachelor of Engineering',
    startDate: '2020',
    endDate: '2024',
    description: '',
    sortOrder: 0,
    createdAt: '',
    updatedAt: '',
    ...overrides,
  };
}

describe('buildPathGeometry', () => {
  it('alternates x position left/right for successive points', () => {
    const { points } = buildPathGeometry(4);
    expect(points).toHaveLength(4);
    expect(points[0]!.x).not.toBe(points[1]!.x);
    expect(points[0]!.x).toBe(points[2]!.x);
    expect(points[1]!.x).toBe(points[3]!.x);
  });

  it('increases y for each successive point', () => {
    const { points } = buildPathGeometry(3);
    expect(points[1]!.y).toBeGreaterThan(points[0]!.y);
    expect(points[2]!.y).toBeGreaterThan(points[1]!.y);
  });

  it('produces a straight stub path for a single point', () => {
    const { pathData, points } = buildPathGeometry(1);
    expect(points).toHaveLength(1);
    expect(pathData).toContain('L');
  });

  it('returns empty geometry for zero points', () => {
    const { points, pathData } = buildPathGeometry(0);
    expect(points).toEqual([]);
    expect(pathData).toBe('');
  });

  it('grows the viewBox height with more points', () => {
    const a = buildPathGeometry(2);
    const b = buildPathGeometry(4);
    expect(b.viewBoxHeight).toBeGreaterThan(a.viewBoxHeight);
  });
});

describe('getEducationIcon', () => {
  it('picks the code icon for computer science degrees', () => {
    expect(getEducationIcon(makeEntry({ degree: 'B.Tech, Computer Science' }))).toBe(Code2);
  });

  it('picks the school icon for school-level entries', () => {
    expect(getEducationIcon(makeEntry({ degree: 'High School Diploma', institution: 'Springfield School' }))).toBe(
      School,
    );
  });

  it('falls back to the graduation cap icon otherwise', () => {
    expect(getEducationIcon(makeEntry({ degree: 'MBA', institution: 'Global Institute of Management' }))).toBe(
      GraduationCap,
    );
  });
});

describe('formatEducationRange', () => {
  it('formats a full range', () => {
    expect(formatEducationRange('2020', '2024')).toBe('2020 – 2024');
  });

  it('shows Present for an ongoing entry', () => {
    expect(formatEducationRange('2020', null)).toBe('2020 – Present');
  });

  it('returns empty string when both dates are missing', () => {
    expect(formatEducationRange('', null)).toBe('');
  });
});
