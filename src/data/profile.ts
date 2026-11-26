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
  about: About;
  education: Education;
}

export const profile: Profile = {
  name: 'Aswin Muthalraju',
  roleLine: 'Frontend developer & UI/UX designer',
  secondaryIdentity: 'Full-stack + AI/agent builder',
  availability: 'Open to work',
  location: 'Chennai, Tamil Nadu, India',
  email: 'aswinmuthalraju27@gmail.com',
  phone: '+91 90900 22727',
  github: 'https://github.com/Aswinmuthalraju',
  about: {
    paragraphs: [
      'I build interfaces for complex systems, from a 3D architectural planner to an operating-systems lab that lets students experiment in the browser.',
      'I work with React and TypeScript on the front end and with FastAPI, Node.js, and Supabase behind it. I also build local AI tools and pair them with rules-based systems when the result needs to be auditable.',
      'I’m studying Computer Science and Engineering at SRM Institute of Science and Technology in Chennai.',
    ],
  },
  education: {
    institution: 'SRM Institute of Science and Technology, Chennai, Tamil Nadu',
    degree: 'B.Tech, Computer Science and Engineering',
    location: 'Chennai, Tamil Nadu',
    dateRange: 'Aug 2024 – May 2028 (ongoing)',
  },
};
