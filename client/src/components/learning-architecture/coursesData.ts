// Structured data for the "What I've Learned" section.
//
// These are self-taught / hands-on learning topics, not formal courses or
// certifications — titles and technologies are grounded in skills already
// confirmed via the Skills CMS (/admin/skills). To add or edit a topic, just
// edit this array — no component changes needed.

export type CourseCategory = 'frontend' | 'backend';
export type CourseStatus = 'practiced' | 'exploring';

export interface Course {
  id: string;
  category: CourseCategory;
  title: string;
  tagline: string;
  description: string;
  skills: string[];
  technologies: string[];
  status: CourseStatus;
}

export const COURSES: Course[] = [
  {
    id: 'javascript',
    category: 'frontend',
    title: 'JavaScript',
    tagline: 'Modern JavaScript & ES6+',
    description: 'Core language fundamentals, async patterns, and modern ES6+ syntax used across every frontend build.',
    skills: ['ES6+ syntax', 'Async/await & promises', 'DOM & event handling', 'Array/object methods'],
    technologies: ['JavaScript'],
    status: 'practiced',
  },
  {
    id: 'typescript',
    category: 'frontend',
    title: 'TypeScript',
    tagline: 'Type-safe frontend development',
    description: 'Static typing across React applications — interfaces, generics, and strict-mode discipline.',
    skills: ['Interfaces & generics', 'Strict null checks', 'Typed component props', 'API response typing'],
    technologies: ['TypeScript'],
    status: 'practiced',
  },
  {
    id: 'react',
    category: 'frontend',
    title: 'React',
    tagline: 'Component-driven application development',
    description: 'Building composable, state-driven UIs — hooks, data fetching, and reusable component architecture.',
    skills: ['Hooks & custom hooks', 'Component composition', 'Client-side routing', 'Data fetching & caching'],
    technologies: ['React.js', 'TypeScript'],
    status: 'practiced',
  },
  {
    id: 'ui-ux',
    category: 'frontend',
    title: 'UI / UX',
    tagline: 'Responsive & interactive interfaces',
    description: 'Translating designs into responsive, accessible interfaces with a consistent visual system.',
    skills: ['Responsive layout', 'Accessible markup', 'Design systems', 'Micro-interactions'],
    technologies: ['HTML', 'CSS', 'Material UI'],
    status: 'practiced',
  },
  {
    id: 'java',
    category: 'backend',
    title: 'Java',
    tagline: 'Core Java & OOP',
    description: 'Object-oriented fundamentals underpinning every backend service — the language the rest is built on.',
    skills: ['OOP principles', 'Collections framework', 'Exception handling', 'Multithreading basics'],
    technologies: ['Java'],
    status: 'practiced',
  },
  {
    id: 'spring-boot',
    category: 'backend',
    title: 'Spring Boot',
    tagline: 'REST APIs & enterprise backend',
    description: 'Building and securing REST services — routing, validation, and layered application architecture.',
    skills: ['REST API development', 'Spring Data & JPA', 'Request validation', 'API architecture'],
    technologies: ['Java', 'Spring Boot', 'REST APIs'],
    status: 'practiced',
  },
  {
    id: 'database',
    category: 'backend',
    title: 'Database',
    tagline: 'PostgreSQL / SQL',
    description: 'Relational schema design and querying — the persistence layer behind full-stack applications.',
    skills: ['Schema design', 'SQL querying', 'Joins & indexing', 'ORM integration'],
    technologies: ['PostgreSQL', 'SQL'],
    status: 'practiced',
  },
  {
    id: 'devops',
    category: 'backend',
    title: 'DevOps & Deployment',
    tagline: 'Containers & shipping software',
    description: 'Packaging and running services in containers — the practical side of getting code into production.',
    skills: ['Containerization', 'Version control workflows', 'Environment configuration'],
    technologies: ['Docker', 'Git'],
    status: 'exploring',
  },
];

export const LEARNING_LOOP_WORDS = ['Learn', 'Build', 'Break', 'Improve', 'Repeat'];

export interface SkillFlowStage {
  id: string;
  label: string;
  description: string;
}

export const SKILL_FLOW_STAGES: SkillFlowStage[] = [
  { id: 'learn', label: 'Learn', description: 'Self-driven study & practice' },
  { id: 'knowledge', label: 'Knowledge', description: 'Concepts become understanding' },
  { id: 'project', label: 'Project', description: 'Understanding becomes implementation' },
  { id: 'experience', label: 'Experience', description: 'Implementation becomes engineering' },
];
