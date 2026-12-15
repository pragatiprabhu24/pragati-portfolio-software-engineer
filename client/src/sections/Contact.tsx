import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Github, Linkedin } from 'lucide-react';
import { Container } from '@/components/Container';
import { useProfile } from '@/api/profile';
import { useSocialLinks } from '@/api/socialLinks';
import { ContactBackground } from '@/components/contact/ContactBackground';
import { StatusBadge } from '@/components/contact/StatusBadge';
import { DeveloperImagePanel } from '@/components/contact/DeveloperImagePanel';
import { ContactInfoItem } from '@/components/contact/ContactInfoItem';
import { ContactForm } from '@/components/contact/ContactForm';
import { resolveProfilePhoto } from '@/config/profilePhoto';
import type { SocialLink } from '@/types';

// No CMS field exists for phone (the original data model never included one —
// this is a single static value the site owner gave directly, not admin-editable).
const PHONE_DISPLAY = '+91 93731 46276';
const PHONE_HREF = 'tel:+919373146276';
const LOCATION = 'Maharashtra, India';

const EASE = [0.16, 1, 0.3, 1] as const;

function findSocialUrl(links: SocialLink[], platform: string): string | null {
  return links.find((link) => link.platform === platform)?.url ?? null;
}

export function Contact() {
  const { data: profile } = useProfile();
  const { data: socialLinks = [] } = useSocialLinks();

  const name = profile?.name ?? 'Pragati Prabhu';
  const title = profile?.title ?? 'Full Stack Developer';
  const emailUrl = findSocialUrl(socialLinks, 'email');
  const githubUrl = findSocialUrl(socialLinks, 'github');
  const linkedinUrl = findSocialUrl(socialLinks, 'linkedin');

  return (
    <section id="contact" className="relative overflow-hidden py-28 md:py-36">
      <ContactBackground />

      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.5 }}
          >
            <StatusBadge />
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.8, delay: 0.1, ease: EASE }}
            className="mt-6 font-heading text-4xl font-semibold uppercase leading-[1.05] tracking-tight text-fg sm:text-5xl md:text-6xl"
          >
            Let&apos;s create
            <br />
            <span className="text-accent">something great.</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="mx-auto mt-6 max-w-xl text-fg-muted"
          >
            Have an idea, a project, or an opportunity?
            <br className="hidden sm:block" />
            Let&apos;s turn it into something meaningful.
          </motion.p>
        </div>

        <div className="mt-20 grid grid-cols-1 gap-y-16 gap-x-16 lg:grid-cols-[45%_55%]">
          <div className="order-1 lg:col-start-1 lg:row-start-1">
            <DeveloperImagePanel name={name} title={title} imageUrl={resolveProfilePhoto(profile?.profileImageUrl)} />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="order-2 mx-auto w-full max-w-md lg:col-start-1 lg:row-start-2 lg:mx-0"
          >
            <h3 className="font-heading text-2xl font-semibold tracking-tight text-fg">{name}</h3>
            <p className="text-fg-muted">{title}</p>

            <div className="mt-6 space-y-1">
              {emailUrl && (
                <ContactInfoItem
                  icon={<Mail size={18} />}
                  label="Email"
                  value={emailUrl.replace('mailto:', '')}
                  href={emailUrl}
                  effect="envelope"
                />
              )}
              <ContactInfoItem icon={<Phone size={18} />} label="Phone" value={PHONE_DISPLAY} href={PHONE_HREF} effect="pulse" />
              <ContactInfoItem icon={<MapPin size={18} />} label="Location" value={LOCATION} effect="none" />
              {linkedinUrl && (
                <ContactInfoItem
                  icon={<Linkedin size={18} />}
                  label="LinkedIn"
                  value="Connect on LinkedIn"
                  href={linkedinUrl}
                  effect="slide"
                />
              )}
              {githubUrl && (
                <ContactInfoItem
                  icon={<Github size={18} />}
                  label="GitHub"
                  value="View my work"
                  href={githubUrl}
                  effect="terminal"
                />
              )}
            </div>
          </motion.div>

          <div className="order-3 lg:col-start-2 lg:row-start-1 lg:row-span-2">
            <ContactForm />
          </div>
        </div>
      </Container>
    </section>
  );
}
