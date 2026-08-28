export interface Project {
  id: number;
  name: string;
  slug: string;
  description: string;
  detailedDescription: string;
  technologies: string[];
  category: string;
  images: string[];
  githubUrl: string | null;
  liveUrl: string | null;
  featured: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}
