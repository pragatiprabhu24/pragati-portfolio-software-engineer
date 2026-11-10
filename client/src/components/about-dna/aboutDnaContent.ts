export interface DnaNodeContent {
  id: string;
  icon: string;
  label: string;
  description: string;
  /** Position around the center, in degrees (0 = right, 90 = down). */
  angle: number;
}

export const DNA_NODES: DnaNodeContent[] = [
  {
    id: 'quick-learner',
    icon: '⚡',
    label: 'Quick Learner',
    description: 'I enjoy entering unfamiliar technologies and quickly turning them into working solutions.',
    angle: -45,
  },
  {
    id: 'problem-solver',
    icon: '🧠',
    label: 'Problem Solver',
    description: 'I break complex problems into smaller, practical and maintainable solutions.',
    angle: 45,
  },
  {
    id: 'adaptability',
    icon: '🔄',
    label: 'Adaptability',
    description: 'Different technology. Different problem. I adapt, understand and build.',
    angle: 135,
  },
  {
    id: 'curiosity',
    icon: '🔍',
    label: 'Curiosity',
    description: 'I constantly explore new tools, ideas and better ways to build.',
    angle: 225,
  },
];

export interface TimelineEntry {
  year: string;
  description: string;
}

export const TIMELINE: TimelineEntry[] = [
  { year: '2022', description: 'Started building' },
  { year: '2023', description: 'Expanded full-stack development' },
  { year: '2024', description: 'Built real-world applications' },
  { year: '2025', description: 'Explored cloud and modern development' },
  { year: '2026', description: 'Still learning. Still building.' },
];

export const MINDSET_STAGES: string[] = ['Explore', 'Learn', 'Build', 'Improve'];
