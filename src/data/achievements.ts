export type AchievementSize = 'large' | 'medium' | 'small';
export type AchievementCategory = 'Hackathon' | 'Certification' | 'Workshop' | 'Milestone';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  date?: string;
  size: AchievementSize;
  /** Card chip label — derived from each entry's own title/description wording. */
  category: AchievementCategory;
}

// NOTE: an OCI AI Certifications entry is intentionally omitted here — add it
// only once actually earned. See [PLACEHOLDER: OCI AI CERTIFICATIONS] in the source content.
export const achievements: Achievement[] = [
  {
    id: 'ossome-hacks-3',
    title: 'First Place — OSSOME HACKS 3.0',
    description:
      '24-hour national hackathon, GitHub Community SRM × ArmorIQ, "Claw & Shield" security track. Placed 1st out of all competing teams. Led design of ENFORX and architected the core enforcement pipeline in Python under time pressure.',
    date: 'April 2026',
    size: 'large',
    category: 'Hackathon',
  },
  {
    id: 'nptel-oop',
    title: 'NPTEL — Fundamentals of Object Oriented Programming',
    description: 'Certification.',
    size: 'medium',
    category: 'Certification',
  },
  {
    id: 'genai-workshop',
    title: 'Innovate with Generative AI',
    description: 'Two-day hands-on workshop, 28–29 July 2025.',
    date: 'Jul 2025',
    size: 'medium',
    category: 'Workshop',
  },
  {
    id: 'hackathons-participated',
    title: 'Hackathons Participated',
    description: "Innovatex'25, Hackcelr8, Intellithon.",
    size: 'medium',
    category: 'Milestone',
  },
];
