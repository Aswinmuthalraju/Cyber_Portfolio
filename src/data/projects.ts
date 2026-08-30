export type ProjectCategory = 'AI / ML' | 'Web';

export interface Project {
  id: string;
  index: string;
  slug: string;
  title: string;
  /** Coarse grouping for the filter tabs — derived from each project's own stack/solution. */
  category: ProjectCategory;
  /** Marks the flagship card (ENFORX — the hackathon-winning project). */
  featured?: boolean;
  oneLiner: string;
  role: string;
  stack: string[];
  problem: string;
  solution: string;
  result?: string;
  status?: string;
  link: string;
  previewType: 'generated' | 'image';
  previewDescription: string;
  hue: string;
}

export const projects: Project[] = [
  {
    id: 'enforx',
    index: '01',
    slug: 'enforx',
    title: 'ENFORX',
    category: 'AI / ML',
    featured: true,
    oneLiner:
      'A multi-agent AI trading safety system built on Causal Integrity Enforcement.',
    role: 'Lead architect / creator',
    stack: ['Python', 'Mistral (Ollama)', 'OpenClaw', 'ArmorClaw', 'Alpaca API'],
    problem:
      'AI trading agents are judged on their output, not on their reasoning. An agent can reach a plausible-looking trade through a broken or manipulated chain of reasoning, and output-only safety checks will pass it.',
    solution:
      "A 10-layer safety pipeline that validates the agent's entire reasoning chain from user intent to executed trade, rejecting unsafe actions before execution. Layers 5–9 are fully deterministic and LLM-free, so every enforcement decision is auditable and reproducible. Shipped as an OpenClaw plugin with ArmorClaw cryptographic proofs; live paper trading through the Alpaca API.",
    result: 'First Place, OSSOME HACKS 3.0 (Claw & Shield track).',
    link: '[PLACEHOLDER: ENFORX_REPO_URL]',
    previewType: 'generated',
    previewDescription:
      'An abstract visual: a 10-layer stack with signals passing through and being rejected.',
    hue: '--accent-blue',
  },
  {
    id: 'scriptarc',
    index: '02',
    slug: 'scriptarc',
    title: 'ScriptArc',
    category: 'Web',
    oneLiner: 'A gamified coding education platform with in-browser execution.',
    role: 'Full-stack developer',
    stack: ['React 19', 'FastAPI', 'Supabase', 'Judge0 CE', 'Bunny Stream', 'PostgreSQL'],
    problem:
      'Coding courses are either passive video or bare code editors — rarely both, and rarely motivating enough to finish.',
    solution:
      'Checkpoint-based video challenges with a real in-browser editor running multi-language code through Judge0, plus a hint system, role-based auth, progress tracking, real-time leaderboards, and SHA-256 tamper-detected certificates. Video delivery scales through Bunny Stream.',
    status: '2025 – Present',
    link: '[PLACEHOLDER: SCRIPTARC_URL]',
    previewType: 'generated',
    previewDescription: 'A level-progression path.',
    hue: '--accent-cyan',
  },
  {
    id: 'os-vlab',
    index: '03',
    slug: 'os-vlab',
    title: 'OS-VLab',
    category: 'Web',
    oneLiner: 'An interactive Operating Systems virtual laboratory.',
    role: 'Sole developer — architecture, algorithms, UI',
    stack: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS', 'Framer Motion'],
    problem:
      'OS algorithms are taught as static diagrams on a whiteboard; students memorise them instead of seeing them run.',
    solution:
      'Live simulations for CPU scheduling (FCFS, SJF, SRTF, Priority, Round Robin), memory management, disk scheduling, and deadlock detection, with animated Gantt charts, interactive quizzes, and automatic waiting-time/turnaround/throughput metrics. Fully client-side, zero backend dependency, mobile-responsive.',
    link: 'https://osvlab-11669936-89798.web.app',
    previewType: 'generated',
    previewDescription: 'An animated Gantt chart.',
    hue: '--accent-green',
  },
  {
    id: 'forgekit',
    index: '04',
    slug: 'forgekit',
    title: 'ForgeKit',
    category: 'AI / ML',
    oneLiner: 'A free local AI fine-tuning platform for students.',
    role: 'Sole developer',
    stack: ['Python', 'QLoRA', 'PyTorch', 'Autoresearch'],
    problem:
      'Fine-tuning a model normally means cloud GPUs and API bills — a hard wall for students.',
    solution:
      'Auto-detects local hardware and fine-tunes models via QLoRA on a personal consumer GPU with zero cloud and zero API cost. Measures hallucination pre- and post-training, and runs an automated overnight optimization loop.',
    link: '[PLACEHOLDER: FORGEKIT_REPO_URL]',
    previewType: 'generated',
    previewDescription: 'A training-loss curve.',
    hue: '--accent-blue',
  },
  {
    id: 'chainflowx',
    index: '05',
    slug: 'chainflowx',
    title: 'CHAINflowX',
    category: 'AI / ML',
    oneLiner: 'A supply-chain contagion engine with fully local AI.',
    role: 'Sole developer',
    stack: ['React 18', 'JavaScript', 'globe.gl', 'Gemma 4 E4B', 'Qwen3:8B'],
    problem:
      'Supply-chain risk tools are opaque, cloud-bound, and give scores nobody can trace back to a cause.',
    solution:
      'BFS propagation across 18 maritime routes and 6 chokepoints, producing a Ripple Score and "Disruption DNA" — derivable, back-tested, traceable metrics. Dual local models handle classification and 7-day forecasting: zero cloud, zero egress, fully open-source. Rendered on an interactive 3D globe.',
    link: '[PLACEHOLDER: CHAINFLOWX_REPO_URL]',
    previewType: 'generated',
    previewDescription: 'A wireframe globe with propagating routes.',
    hue: '--accent-cyan',
  },
];
