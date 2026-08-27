export interface Profile {
  id: number;
  name: string;
  title: string;
  intro: string;
  aboutText: string;
  profileImageUrl: string | null;
  resumeUrl: string | null;
  createdAt: string;
  updatedAt: string;
}
