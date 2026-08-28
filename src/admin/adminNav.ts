import {
  LayoutDashboard,
  User,
  Link2,
  Briefcase,
  FolderKanban,
  Sparkles,
  GraduationCap,
  Settings,
  Mail,
  type LucideIcon,
} from 'lucide-react';

export interface AdminNavItem {
  path: string;
  label: string;
  icon: LucideIcon;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/profile', label: 'Profile', icon: User },
  { path: '/admin/social-links', label: 'Social Links', icon: Link2 },
  { path: '/admin/experience', label: 'Experience', icon: Briefcase },
  { path: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { path: '/admin/skills', label: 'Skills', icon: Sparkles },
  { path: '/admin/education', label: 'Education', icon: GraduationCap },
  { path: '/admin/settings', label: 'Settings', icon: Settings },
  { path: '/admin/messages', label: 'Messages', icon: Mail },
];
