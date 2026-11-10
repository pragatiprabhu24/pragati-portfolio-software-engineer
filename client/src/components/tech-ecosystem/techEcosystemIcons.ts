import type { ComponentType } from 'react';
import {
  SiReact,
  SiTypescript,
  SiJavascript,
  SiSpringboot,
  SiNodedotjs,
  SiPostgresql,
  SiGit,
  SiGithub,
  SiDocker,
} from 'react-icons/si';
import { FaJava, FaAws } from 'react-icons/fa6';
import { Braces, Database, Cloud, Terminal, Server, Network, Code2 } from 'lucide-react';

export interface TechEcosystemIcon {
  id: string;
  label: string;
  category: 'Frontend' | 'Backend' | 'Database' | 'Cloud' | 'Engineering';
  Icon: ComponentType<{ size?: number | string; className?: string }>;
}

// The full-stack identity from the spec (Frontend: React/TypeScript/JavaScript,
// Backend: Java/Spring Boot/REST APIs, Database: PostgreSQL/SQL, Cloud: AWS,
// Engineering: Git/Docker/API/System Design) rendered as background chips —
// never as a skills list (that already exists in the Skills section).
export const TECH_ECOSYSTEM_ICONS: TechEcosystemIcon[] = [
  { id: 'react', label: 'React', category: 'Frontend', Icon: SiReact },
  { id: 'typescript', label: 'TypeScript', category: 'Frontend', Icon: SiTypescript },
  { id: 'javascript', label: 'JavaScript', category: 'Frontend', Icon: SiJavascript },
  { id: 'java', label: 'Java', category: 'Backend', Icon: FaJava },
  { id: 'spring-boot', label: 'Spring Boot', category: 'Backend', Icon: SiSpringboot },
  { id: 'nodejs', label: 'Node.js', category: 'Backend', Icon: SiNodedotjs },
  { id: 'rest-api', label: 'REST API', category: 'Backend', Icon: Braces },
  { id: 'postgresql', label: 'PostgreSQL', category: 'Database', Icon: SiPostgresql },
  { id: 'sql', label: 'SQL & Databases', category: 'Database', Icon: Database },
  { id: 'aws', label: 'AWS', category: 'Cloud', Icon: FaAws },
  { id: 'cloud', label: 'Cloud Infrastructure', category: 'Cloud', Icon: Cloud },
  { id: 'git', label: 'Git', category: 'Engineering', Icon: SiGit },
  { id: 'github', label: 'GitHub', category: 'Engineering', Icon: SiGithub },
  { id: 'docker', label: 'Docker', category: 'Engineering', Icon: SiDocker },
  { id: 'terminal', label: 'Terminal', category: 'Engineering', Icon: Terminal },
  { id: 'server', label: 'Backend Server', category: 'Engineering', Icon: Server },
  { id: 'system-design', label: 'System Design', category: 'Engineering', Icon: Network },
  { id: 'clean-code', label: 'Clean Code', category: 'Engineering', Icon: Code2 },
];
