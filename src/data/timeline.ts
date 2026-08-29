export type TimelineNodeKind = 'start' | 'milestone' | 'achievement' | 'projected';

export interface TimelineNode {
  id: string;
  date: string;
  label: string;
  description?: string;
  kind: TimelineNodeKind;
}

export const timeline: TimelineNode[] = [
  {
    id: 'btech-start',
    date: 'Aug 2024',
    label: 'B.Tech CSE begins',
    description: 'Started B.Tech, Computer Science and Engineering at SRM IST, Chennai.',
    kind: 'start',
  },
  {
    id: 'genai-workshop',
    date: 'Jul 2025',
    label: 'Innovate with Generative AI workshop',
    description: 'Two-day hands-on workshop, 28–29 July 2025.',
    kind: 'milestone',
  },
  {
    id: 'hackathons-2025',
    date: '2025',
    label: "Hackathons: Innovatex'25, Hackcelr8, Intellithon",
    kind: 'milestone',
  },
  {
    id: 'ossome-hacks-win',
    date: 'Apr 2026',
    label: '1st Place, OSSOME HACKS 3.0 — ENFORX',
    description:
      '24-hour national hackathon (GitHub Community SRM × ArmorIQ, Claw & Shield track). Led design of ENFORX and architected the core enforcement pipeline.',
    kind: 'achievement',
  },
  {
    id: 'graduation',
    date: 'May 2028',
    label: 'Graduation',
    kind: 'projected',
  },
];
