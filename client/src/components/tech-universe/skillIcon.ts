import { Code, Server, Database, Wrench, Sparkles, type LucideIcon } from 'lucide-react';
import {
  SiReact,
  SiNextdotjs,
  SiRedux,
  SiJavascript,
  SiTypescript,
  SiHtml5,
  SiCss,
  SiBootstrap,
  SiTailwindcss,
  SiMui,
  SiNodedotjs,
  SiExpress,
  SiSpring,
  SiPython,
  SiFlask,
  SiFastapi,
  SiMysql,
  SiPostgresql,
  SiMongodb,
  SiDocker,
  SiGithub,
  SiGit,
  SiVuedotjs,
  SiAngular,
  SiGraphql,
  SiRedis,
  SiKubernetes,
  SiFigma,
  SiSass,
  SiLinux,
  SiNginx,
  SiPostman,
  SiFirebase,
  SiVite,
  SiWebpack,
} from 'react-icons/si';
import { FaJava } from 'react-icons/fa6';
import type { IconType } from 'react-icons';
import type { Skill } from '@/types';

const ICON_MAP: Record<string, LucideIcon> = {
  code: Code,
  server: Server,
  database: Database,
  wrench: Wrench,
};

// Brand logo + its official color, keyed by a normalized technology name.
// A few otherwise-black marks (Next.js, Express, GitHub, Flask, Linux) are
// pinned to white instead, since this site's theme is dark and the real
// black brand color would be invisible against it.
const BRAND_ICON_MAP: Record<string, { Icon: IconType; color: string }> = {
  reactjs: { Icon: SiReact, color: '#61DAFB' },
  react: { Icon: SiReact, color: '#61DAFB' },
  nextjs: { Icon: SiNextdotjs, color: '#FFFFFF' },
  redux: { Icon: SiRedux, color: '#764ABC' },
  javascript: { Icon: SiJavascript, color: '#F7DF1E' },
  typescript: { Icon: SiTypescript, color: '#3178C6' },
  html: { Icon: SiHtml5, color: '#E34F26' },
  html5: { Icon: SiHtml5, color: '#E34F26' },
  css: { Icon: SiCss, color: '#1572B6' },
  css3: { Icon: SiCss, color: '#1572B6' },
  bootstrap: { Icon: SiBootstrap, color: '#7952B3' },
  tailwindcss: { Icon: SiTailwindcss, color: '#38BDF8' },
  materialui: { Icon: SiMui, color: '#007FFF' },
  nodejs: { Icon: SiNodedotjs, color: '#339933' },
  expressjs: { Icon: SiExpress, color: '#FFFFFF' },
  java: { Icon: FaJava, color: '#E76F00' },
  springboot: { Icon: SiSpring, color: '#6DB33F' },
  spring: { Icon: SiSpring, color: '#6DB33F' },
  python: { Icon: SiPython, color: '#3776AB' },
  flask: { Icon: SiFlask, color: '#FFFFFF' },
  fastapi: { Icon: SiFastapi, color: '#009688' },
  mysql: { Icon: SiMysql, color: '#4479A1' },
  postgresql: { Icon: SiPostgresql, color: '#4169E1' },
  mongodb: { Icon: SiMongodb, color: '#47A248' },
  docker: { Icon: SiDocker, color: '#2496ED' },
  github: { Icon: SiGithub, color: '#FFFFFF' },
  git: { Icon: SiGit, color: '#F05032' },
  vuejs: { Icon: SiVuedotjs, color: '#4FC08D' },
  angular: { Icon: SiAngular, color: '#DD0031' },
  graphql: { Icon: SiGraphql, color: '#E10098' },
  redis: { Icon: SiRedis, color: '#DC382D' },
  kubernetes: { Icon: SiKubernetes, color: '#326CE5' },
  figma: { Icon: SiFigma, color: '#F24E1E' },
  sass: { Icon: SiSass, color: '#CC6699' },
  linux: { Icon: SiLinux, color: '#FFFFFF' },
  nginx: { Icon: SiNginx, color: '#009639' },
  postman: { Icon: SiPostman, color: '#FF6C37' },
  firebase: { Icon: SiFirebase, color: '#FFCA28' },
  vite: { Icon: SiVite, color: '#646CFF' },
  webpack: { Icon: SiWebpack, color: '#8DD6F9' },
};

function normalize(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export interface SkillIcon {
  Icon: IconType | LucideIcon;
  /** Real brand color, when the skill matched a known technology logo. */
  color?: string;
}

// Looks up a real per-technology brand logo by skill name first, falling
// back to the generic category icon (skill.icon) for anything unrecognized
// — e.g. a technology an admin added that isn't in BRAND_ICON_MAP yet.
export function getSkillIcon(skill: Pick<Skill, 'name' | 'icon'>): SkillIcon {
  const brand = BRAND_ICON_MAP[normalize(skill.name)];
  if (brand) return brand;
  return { Icon: ICON_MAP[skill.icon] ?? Sparkles };
}

// Text labels rather than a numeric/percentage score — proficiency here is a
// self-assessment, not a measured or certified fact.
export const LEVEL_LABELS: Record<Skill['level'], string> = {
  familiar: 'Familiar',
  proficient: 'Proficient',
  advanced: 'Advanced',
};

// How many of 3 segments to light up in the qualitative confidence indicator.
export const LEVEL_SEGMENTS: Record<Skill['level'], number> = {
  familiar: 1,
  proficient: 2,
  advanced: 3,
};
