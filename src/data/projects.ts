export type ProjectCategory = 'AI / ML' | 'Web'

export interface Project {
  id: string
  index: string
  title: string
  category: ProjectCategory
  hue: '--accent-blue' | '--accent-cyan' | '--accent-green'
  featured?: boolean
  description: string
  detail: string
  stack: string[]
  repository: string
  demo?: string
  recognition?: string
}

export const projects: [Project, ...Project[]] = [
  {
    id: 'archadapt',
    index: '01',
    title: 'ArchAdapt',
    category: 'AI / ML',
    hue: '--accent-blue',
    featured: true,
    description: 'Turn a residential brief into an editable floor plan and an interactive 3D massing model.',
    detail: 'I built a generation workflow that pairs AI-assisted spatial planning with a rules-based layout and geometry engine. Users can revise plans in plain language and export drawings and models in DXF and OBJ formats.',
    stack: ['Next.js', 'TypeScript', 'Three.js', 'Supabase'],
    repository: 'https://github.com/Aswinmuthalraju/ArchAdapt',
    demo: 'https://archadapt.vercel.app',
  },
  {
    id: 'enforx',
    index: '02',
    title: 'ENFORX',
    category: 'AI / ML',
    hue: '--accent-blue',
    description: 'An auditable safety layer for agents that execute paper trades.',
    detail: 'The pipeline checks decisions from user intent through execution. Deterministic validation layers make enforcement decisions reproducible, and the Alpaca integration runs against a paper-trading account.',
    stack: ['Python', 'OpenClaw', 'Ollama', 'Alpaca'],
    repository: 'https://github.com/Aswinmuthalraju/ENFORX',
    recognition: '1st place, OSSOME HACKS 3.0',
  },
  {
    id: 'chainflowx',
    index: '03',
    title: 'ChainFlowX',
    category: 'Web',
    hue: '--accent-cyan',
    description: 'A live dashboard that traces how supply-chain disruptions spread across trade routes.',
    detail: 'The dashboard ingests and classifies public events, propagates risk across a dependency graph, and visualizes chokepoints and rerouting options on an interactive 3D globe.',
    stack: ['React', 'globe.gl', 'GDELT', 'OpenAI-compatible API'],
    repository: 'https://github.com/Aswinmuthalraju/ChainFlowX',
    demo: 'https://chainflowx.vercel.app',
  },
  {
    id: 'os-vlab',
    index: '04',
    title: 'OS-VLab',
    category: 'Web',
    hue: '--accent-green',
    description: 'A virtual lab for experimenting with operating-system algorithms in the browser.',
    detail: 'Students can run scheduling, memory, and deadlock simulations, inspect Gantt charts, and test their understanding with quizzes. Saved simulation states can be shared by permalink.',
    stack: ['React', 'TypeScript', 'Vite', 'Supabase'],
    repository: 'https://github.com/Aswinmuthalraju/OS_VLab',
    demo: 'https://osvlab-11669936-89798.web.app',
  },
]
