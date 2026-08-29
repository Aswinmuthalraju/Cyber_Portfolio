import { profile } from '@/data/profile';

export interface SocialLink {
  label: string;
  href: string;
  icon?: string;
}

export const links = {
  github: profile.github,
  linkedin: profile.linkedin,
  email: profile.email,
  phone: profile.phone,
};

export const socialLinks: SocialLink[] = [
  { label: 'GitHub', href: profile.github, icon: 'github' },
  { label: 'LinkedIn', href: profile.linkedin, icon: 'linkedin' },
];
