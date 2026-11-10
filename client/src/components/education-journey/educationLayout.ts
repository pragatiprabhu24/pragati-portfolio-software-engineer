import { Code2, GraduationCap, School } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Education } from '@/types';

export interface EducationPoint {
  x: number;
  y: number;
}

const VIEWBOX_WIDTH = 1000;
// Kept close to center so the flanking cards (anchored to the container's
// outer edges, see EducationTimeline) always have room beside the spine.
const LEFT_X = 420;
const RIGHT_X = 580;
const FIRST_Y = 140;
const Y_STEP = 420;
const BOTTOM_PADDING = 140;

export interface PathGeometry {
  points: EducationPoint[];
  pathData: string;
  viewBoxHeight: number;
}

// A gentle alternating left/right curve through N milestones, built from
// cubic beziers with control points at each node's own x so the line eases
// smoothly into and out of every point rather than kinking.
export function buildPathGeometry(count: number): PathGeometry {
  const points: EducationPoint[] = Array.from({ length: count }, (_, i) => ({
    x: i % 2 === 0 ? LEFT_X : RIGHT_X,
    y: FIRST_Y + i * Y_STEP,
  }));

  const viewBoxHeight = count <= 1 ? FIRST_Y + BOTTOM_PADDING : FIRST_Y + (count - 1) * Y_STEP + BOTTOM_PADDING;

  if (count === 0) return { points, pathData: '', viewBoxHeight };
  if (count === 1) {
    const only = points[0]!;
    return { points, pathData: `M ${only.x} 0 L ${only.x} ${only.y}`, viewBoxHeight };
  }

  const first = points[0]!;
  let pathData = `M ${first.x} ${first.y}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1]!;
    const curr = points[i]!;
    const midY = (prev.y + curr.y) / 2;
    pathData += ` C ${prev.x} ${midY}, ${curr.x} ${midY}, ${curr.x} ${curr.y}`;
  }
  return { points, pathData, viewBoxHeight };
}

export { VIEWBOX_WIDTH };

// Decorative icon chosen from real degree/institution text — never invented
// content, just a visual cue for what the entry is about.
export function getEducationIcon(entry: Education): LucideIcon {
  const haystack = `${entry.degree} ${entry.institution}`.toLowerCase();
  if (haystack.includes('computer science') || haystack.includes('cs') || haystack.includes('engineering')) {
    return Code2;
  }
  if (haystack.includes('school') || haystack.includes('high school')) {
    return School;
  }
  return GraduationCap;
}

export function formatEducationRange(startDate: string, endDate: string | null): string {
  if (!startDate && !endDate) return '';
  return `${startDate || '—'} – ${endDate || 'Present'}`;
}
