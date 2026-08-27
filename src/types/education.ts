export interface Education {
  id: number;
  institution: string;
  degree: string;
  startDate: string;
  endDate: string | null;
  description: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}
