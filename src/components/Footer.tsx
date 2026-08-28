import { Github, Linkedin, Mail, ArrowUp } from 'lucide-react';
import { Container } from './Container';
import { useSocialLinks } from '@/api/socialLinks';

const PLATFORM_ICONS: Record<string, typeof Github> = {
  github: Github,
  linkedin: Linkedin,
  email: Mail,
};

export function Footer() {
  const { data: socialLinks = [] } = useSocialLinks();

  return (
    <footer className="border-t border-border py-12">
      <Container className="flex flex-col items-center gap-6 text-center">
        <div>
          <p className="font-heading text-lg text-fg">Pragati Prabhu</p>
          <p className="text-sm text-fg-muted">Full Stack Developer</p>
        </div>
        <div className="flex gap-6">
          {socialLinks.map((link) => {
            const Icon = PLATFORM_ICONS[link.platform] ?? Mail;
            return (
              <a
                key={link.id}
                href={link.url}
                target={link.platform === 'email' ? undefined : '_blank'}
                rel="noreferrer"
                aria-label={link.platform}
                className="text-fg-muted transition-colors hover:text-fg"
              >
                <Icon size={20} />
              </a>
            );
          })}
        </div>
        <p className="text-xs text-fg-muted">© {new Date().getFullYear()} Pragati Prabhu. All rights reserved.</p>
        <a href="/#home" className="flex items-center gap-1 text-xs text-fg-muted hover:text-fg">
          <ArrowUp size={14} /> Back to top
        </a>
      </Container>
    </footer>
  );
}
