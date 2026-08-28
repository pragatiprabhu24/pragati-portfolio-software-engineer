import type { Experience, Skill } from '@/types';

interface Stat {
  value: string;
  label: string;
}

function parseYearMonth(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return null;
  return new Date(Number(match[1]), Number(match[2]) - 1, 1);
}

export function computeAboutStats(experiences: Experience[], skills: Skill[], now: Date = new Date()): Stat[] {
  const startDates = experiences.map((exp) => parseYearMonth(exp.startDate)).filter((d): d is Date => d !== null);

  let years = 0;
  if (startDates.length > 0) {
    const earliest = new Date(Math.min(...startDates.map((d) => d.getTime())));
    const msPerYear = 1000 * 60 * 60 * 24 * 365.25;
    years = Math.floor((now.getTime() - earliest.getTime()) / msPerYear);
  }

  const categoryCount = new Set(skills.map((s) => s.category)).size;

  return [
    { value: `${years}+`, label: 'Years Experience' },
    { value: String(categoryCount), label: 'Skill Categories' },
    { value: String(experiences.length), label: 'Companies' },
  ];
}
