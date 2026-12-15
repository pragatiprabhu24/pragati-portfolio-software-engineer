import hospitalManagementSystem from '@/assets/projects/hospital-management-system.webp';
import genaiPlayground from '@/assets/projects/genai-playground.svg';
import vivahcraftHome from '@/assets/projects/vivahcraft-home.webp';
import vivahcraftTemplates from '@/assets/projects/vivahcraft-templates.webp';
import vivahcraftEditor from '@/assets/projects/vivahcraft-editor.webp';
import type { Project } from '@/types';

export interface ProjectImage {
  src: string;
  caption: string;
}

// Bundled screenshots keyed by project slug; the first one is the cover.
// Images uploaded via /admin/projects (Project.images) take precedence.
const PROJECT_IMAGES: Record<string, ProjectImage[]> = {
  'hospital-management-system': [{ src: hospitalManagementSystem, caption: 'Sign-in screen' }],
  'genai-playground': [{ src: genaiPlayground, caption: 'Multi-modal chat workspace (illustration)' }],
  vivahcraft: [
    { src: vivahcraftHome, caption: 'Landing page with live biodata preview' },
    { src: vivahcraftTemplates, caption: 'Template gallery' },
    { src: vivahcraftEditor, caption: 'Step-by-step editor with live preview and completion tracker' },
  ],
};

type ProjectImageSource = Pick<Project, 'slug' | 'images'>;

export function resolveProjectGallery(project: ProjectImageSource): ProjectImage[] {
  const uploaded = Array.isArray(project.images) ? project.images : [];
  if (uploaded.length > 0) return uploaded.map((src) => ({ src, caption: '' }));
  return PROJECT_IMAGES[project.slug] ?? [];
}

export function resolveProjectCover(project: ProjectImageSource): string | null {
  return resolveProjectGallery(project)[0]?.src ?? null;
}
