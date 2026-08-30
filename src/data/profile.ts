export interface Education {
  institution: string;
  degree: string;
  location: string;
  dateRange: string;
}

export interface About {
  paragraphs: string[];
}

export interface Profile {
  name: string;
  roleLine: string;
  secondaryIdentity: string;
  /** Availability status shown in the Open-to-Work indicator (nav, hero, contact). */
  availability: string;
  location: string;
  email: string;
  phone: string;
  github: string;
  linkedin: string;
  about: About;
  education: Education;
}

export const profile: Profile = {
  name: 'Aswin Muthalraju',
  roleLine: 'Frontend Developer / UI-UX Developer',
  secondaryIdentity: 'Full-stack + AI/agent builder',
  availability: 'Open to work',
  location: 'Chennai, Tamil Nadu, India',
  email: 'aswinmuthalraju27@gmail.com',
  phone: '+91 90900 22727',
  github: 'https://github.com/Aswinmuthalraju',
  linkedin: '[PLACEHOLDER: LINKEDIN_URL]',
  about: {
    paragraphs: [
      "I'm a builder. I care about turning complex problems into interfaces that feel simple, fast, and obvious. Software to me is a bridge between an idea and its impact — which is why I spend as much time on how a thing feels as on how it works.",
      'I work across the stack: React and TypeScript on the front, FastAPI and Node behind it, and increasingly local AI — agents, RAG pipelines, and models I fine-tune and run on my own GPU. I like systems that are auditable and deterministic where it matters, and playful where it doesn\'t.',
      'Currently a B.Tech CSE student at SRM IST, Chennai, shipping projects faster than coursework requires.',
    ],
  },
  education: {
    institution: 'SRM Institute of Science and Technology, Chennai, Tamil Nadu',
    degree: 'B.Tech, Computer Science and Engineering',
    location: 'Chennai, Tamil Nadu',
    dateRange: 'Aug 2024 – May 2028 (ongoing)',
  },
};
