export type ThemeMode = 'dark' | 'light';
export type FontKey = 'sora' | 'space-grotesk' | 'clash-display' | 'inter' | 'ibm-plex-sans' | 'jetbrains-mono';

export interface SiteSettings {
  id: number;
  heroHeadline: string;
  heroSubtext: string;
  themeMode: ThemeMode;
  accentColor: string;
  fontHeading: FontKey;
  fontBody: FontKey;
  seoTitle: string;
  seoDescription: string;
  ogImageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}
