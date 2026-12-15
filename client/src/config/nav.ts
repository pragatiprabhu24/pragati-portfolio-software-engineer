export interface NavItem {
  id: string;
  label: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'courses', label: 'Learning' },
  { id: 'contact', label: 'Contact' },
];

// A stable, module-level reference — `useActiveSection`'s effect is keyed on this
// array's identity, so deriving it inline in a component (`NAV_ITEMS.map(...)`)
// would create a new array every render and tear down/rebuild the
// IntersectionObserver on every render for no reason.
export const NAV_SECTION_IDS: string[] = NAV_ITEMS.map((item) => item.id);
