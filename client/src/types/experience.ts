export interface Experience {
  id: number;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string | null;
  description: string;
  technologies: string[];
  highlights: string[];
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}
