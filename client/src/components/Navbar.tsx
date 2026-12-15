import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import clsx from 'clsx';
import { Container } from './Container';
import { NAV_ITEMS, NAV_SECTION_IDS } from '@/config/nav';
import { useActiveSection } from '@/hooks/useActiveSection';
import { ResumeNavButton } from '@/components/resume/ResumeDownload';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const active = useActiveSection(NAV_SECTION_IDS);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 24);
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={clsx(
        'fixed inset-x-0 top-0 z-40 transition-colors duration-300',
        scrolled && 'border-b border-border bg-bg/70 backdrop-blur-md',
      )}
    >
      <Container className="flex h-16 items-center justify-between">
        <a href="/#home" className="font-heading text-lg font-semibold text-fg">
          PP
        </a>
        <nav className="hidden gap-8 md:flex" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`/#${item.id}`}
              className={clsx(
                'text-sm transition-colors',
                active === item.id ? 'text-accent' : 'text-fg-muted hover:text-fg',
              )}
              aria-current={active === item.id ? 'true' : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <ResumeNavButton className="hidden lg:inline-flex" />
        <button
          className="text-fg md:hidden"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X /> : <Menu />}
        </button>
      </Container>
      {mobileOpen && (
        <nav className="border-t border-border bg-bg px-6 py-4 md:hidden" aria-label="Mobile">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`/#${item.id}`}
              onClick={() => setMobileOpen(false)}
              className="block py-3 text-base text-fg"
            >
              {item.label}
            </a>
          ))}
          <ResumeNavButton className="mt-3" onClick={() => setMobileOpen(false)} />
        </nav>
      )}
    </header>
  );
}
