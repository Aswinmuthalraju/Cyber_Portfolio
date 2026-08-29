export interface Skill {
  id: string;
  name: string;
  context?: string;
}

export interface SkillGroup {
  id: string;
  name: string;
  skills: Skill[];
}

export const skillGroups: SkillGroup[] = [
  {
    id: 'languages',
    name: 'Languages',
    skills: [
      { id: 'javascript', name: 'JavaScript' },
      { id: 'typescript', name: 'TypeScript' },
      { id: 'python', name: 'Python' },
      { id: 'cpp', name: 'C++' },
      { id: 'sql', name: 'SQL' },
      { id: 'html-css', name: 'HTML/CSS' },
    ],
  },
  {
    id: 'frontend',
    name: 'Frontend',
    skills: [
      { id: 'react19', name: 'React 19', context: 'Primary UI framework' },
      { id: 'tailwind', name: 'Tailwind CSS', context: 'Utility-first styling' },
      { id: 'framer-motion', name: 'Framer Motion', context: 'Animation library for React' },
      { id: 'vite', name: 'Vite', context: 'Build tool and dev server' },
    ],
  },
  {
    id: 'backend',
    name: 'Backend',
    skills: [
      { id: 'nodejs', name: 'Node.js' },
      { id: 'express', name: 'Express' },
      { id: 'fastapi', name: 'FastAPI' },
      { id: 'rest-apis', name: 'REST APIs' },
    ],
  },
  {
    id: 'ai-ml',
    name: 'AI / ML',
    skills: [
      { id: 'langchain', name: 'LangChain' },
      { id: 'rag', name: 'RAG', context: 'Retrieval-augmented generation' },
      { id: 'prompt-engineering', name: 'Prompt Engineering' },
      { id: 'qlora', name: 'QLoRA', context: 'Low-rank fine-tuning technique' },
      { id: 'ollama', name: 'Ollama', context: 'Local LLM runtime' },
      { id: 'pytorch', name: 'PyTorch' },
      { id: 'local-llm-deployment', name: 'Local LLM Deployment' },
      { id: 'agent-architectures', name: 'Agent Architectures' },
    ],
  },
  {
    id: 'data',
    name: 'Data',
    skills: [
      { id: 'supabase', name: 'Supabase' },
      { id: 'postgresql', name: 'PostgreSQL' },
    ],
  },
  {
    id: 'tools',
    name: 'Tools',
    skills: [
      { id: 'git', name: 'Git' },
      { id: 'github', name: 'GitHub' },
      { id: 'docker', name: 'Docker' },
      { id: 'vscode', name: 'VS Code' },
      { id: 'judge0', name: 'Judge0 CE', context: 'Code execution sandbox' },
      { id: 'bunny-stream', name: 'Bunny Stream', context: 'Video delivery platform' },
      { id: 'blender', name: 'Blender' },
    ],
  },
  {
    id: 'cs-fundamentals',
    name: 'CS Fundamentals',
    skills: [
      { id: 'dsa', name: 'Data Structures & Algorithms' },
      { id: 'os', name: 'Operating Systems' },
      { id: 'oop', name: 'OOP' },
    ],
  },
];
