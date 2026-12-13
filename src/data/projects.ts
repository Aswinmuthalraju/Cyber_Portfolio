export type ProjectCategory = 'AI / ML' | 'Web'

/**
 * A fact that still needs Aswin's confirmation. Shown as a TODO marker in dev builds only and
 * left out of production renders, so nothing unconfirmed ever ships as if it were true.
 */
export interface PendingFact {
  todo: string
}

export interface CaseStudyResult {
  /** Large figure, e.g. '1st'. Only verified or self-stated facts. */
  value: string
  label: string
}

export interface PipelineStep {
  label: string
  detail: string
  kind: 'ai' | 'deterministic' | 'io'
}

export interface CaseStudy {
  /** One-line context, e.g. the course or event. */
  context: string
  problem: string
  /** Design decisions, one sentence each. Every item traces to the repository. */
  design: string[]
  /** Steps for the pipeline diagram, in order. */
  pipeline: PipelineStep[]
  /** What Aswin personally did. A PendingFact until he confirms it. */
  role: string | PendingFact
  /** The people who built a team project, as Aswin listed them. */
  team?: string[]
  results: (CaseStudyResult | PendingFact)[]
}

export interface Project {
  id: string
  index: string
  title: string
  tagline: string
  category: ProjectCategory
  hue: '--accent-blue' | '--accent-cyan' | '--accent-green'
  description: string
  detail: string
  stack: string[]
  /** Public source link. Omitted when the repository is private. */
  repository?: string
  /** Shown instead of a source link when the repository is private. */
  repositoryNote?: string
  demo?: string
  recognition?: string
  caseStudy?: CaseStudy
}

export function isPending(value: unknown): value is PendingFact {
  return typeof value === 'object' && value !== null && 'todo' in value
}

/**
 * Sources for every case-study fact:
 * - ArchAdapt: README.md, src/engine/design/validateFloorPlan.ts and src/server/ai/provider.ts in
 *   github.com/Aswinmuthalraju/ArchAdapt (private); team and course result as Aswin stated them;
 *   live product checked at archadapt.site on 2026-12-12.
 * - ENFORX: README.md and core/src in github.com/Aswinmuthalraju/ENFORX. "Layers 5 to 8 make no
 *   model calls" was checked: piav.py, ccv.py, fdee.py and dap.py import no LLM client. The role
 *   line is Aswin's own wording from the previous version of this site.
 */
export const projects: [Project, ...Project[]] = [
  {
    id: 'archadapt',
    index: '01',
    title: 'ArchAdapt AI',
    tagline: 'AI architectural copilot for residential floor plans',
    category: 'AI / ML',
    hue: '--accent-cyan',
    description:
      'Turns a family brief, plot size and orientation into a checked floor plan, a matching 3D model, schedules and CAD exports.',
    detail:
      'A hybrid engine: an AI planner (Google Gemini) or a built-in rule planner proposes the room program, then a geometric solver lays it out and a validator checks it before anything is drawn. Plain-language edits revise the same plan and keep every version.',
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'Three.js', 'Google Gemini', 'Supabase'],
    repositoryNote: 'Source is in a private team repository',
    demo: 'https://archadapt.site',
    caseStudy: {
      context: 'Team project · Applied Generative AI course (21CSE306P), SRM IST',
      problem:
        'Ask a general chatbot for a house and you get a picture or loose text: walls that do not meet, rooms that overlap, and a 3D view that disagrees with the plan. Families and designers need a plan they can measure, check and take into CAD.',
      design: [
        'One canonical design object drives the 2D plan, the 3D model, the schedules and every export, so the views cannot drift apart.',
        'The AI planner is optional. Without a model key, or when the model fails, a deterministic rule planner takes over with a visible notice.',
        'Every layout passes a validator before it is shown: room minimums, overlaps, plot bounds, stair reachability, a road-facing entrance and private-room circulation.',
        'Edits like “add a study upstairs” become reviewable proposals with version diffs; locked rooms stay put while the rest regenerates.',
      ],
      pipeline: [
        { label: 'Brief + plot', detail: 'Family, plot size, road side, climate, style', kind: 'io' },
        { label: 'Room program', detail: 'Gemini planner or deterministic rule planner', kind: 'ai' },
        { label: 'Layout solver', detail: 'Geometric solver and spatial optimizer', kind: 'deterministic' },
        { label: 'Validator', detail: 'Rejects plans that break sizing or circulation rules', kind: 'deterministic' },
        { label: 'Plan, 3D, CAD', detail: 'Synced 3D model, schedules, DXF, OBJ and PDF', kind: 'io' },
      ],
      role: 'Built ArchAdapt AI end to end with Naveen M.',
      team: ['Aswin M', 'Naveen M'],
      results: [
        { value: 'Top 5', label: 'Final projects in the Applied Generative AI elective, with an award' },
        { value: 'Live', label: 'Running at archadapt.site' },
        { todo: 'Add evaluation numbers once the ArchAdapt eval harness reports them.' },
      ],
    },
  },
  {
    id: 'enforx',
    index: '02',
    title: 'ENFORX',
    tagline: 'Causal integrity enforcement for autonomous trading agents',
    category: 'AI / ML',
    hue: '--accent-blue',
    description:
      'A layered safety pipeline that checks every step an AI trading agent takes, from the user’s intent to the paper trade, and blocks it the moment the chain drifts.',
    detail:
      'Agents deliberate over a trade, then deterministic layers check the plan against a hashed record of what the user actually asked for. Every decision lands in a hash-chained audit log. Trades run only against Alpaca’s paper-trading API.',
    stack: ['Python', 'Ollama (Mistral)', 'OpenClaw', 'Alpaca paper API'],
    repository: 'https://github.com/Aswinmuthalraju/ENFORX',
    recognition: '1st place, OSSOME HACKS 3.0',
    caseStudy: {
      context: '24-hour hackathon · OSSOME HACKS 3.0 (GitHub Community SRM × ArmorIQ)',
      problem:
        'An AI agent can be steered into a harmful trade through a series of steps that each look reasonable. Checking only the final output misses it. The question is whether the whole chain, from intent to execution, stayed true to what the user asked for.',
      design: [
        'The user’s request becomes a structured intent declaration with a SHA-256 hash, so later layers check against a fixed record rather than the model’s own summary.',
        'Analyst, Risk and Compliance agents debate the trade under a supervisor; the Risk agent can veto, and an Execution agent plans only after consensus.',
        'Layers 5 to 8 make no model calls: plan-to-intent alignment, causal-chain and stress checks, a policy engine, and single-use HMAC delegation tokens.',
        'Input and output firewalls catch prompt injection, encoded payloads, leaked credentials and unknown endpoints. Any BLOCK halts the pipeline and logs why.',
      ],
      pipeline: [
        { label: 'Input firewall', detail: 'Injection, malicious URL and encoding checks', kind: 'deterministic' },
        { label: 'Intent record', detail: 'Request turned into a hashed intent declaration', kind: 'ai' },
        { label: 'Agent deliberation', detail: 'Analyst, Risk (veto), Compliance, Leader', kind: 'ai' },
        { label: 'Layers 5–8', detail: 'Alignment, causal chain, policy and token checks', kind: 'deterministic' },
        { label: 'Paper trade + audit', detail: 'Output firewall, Alpaca paper API, hash-chained log', kind: 'io' },
      ],
      role: 'Team lead and main developer. I planned ENFORX, led the team and wrote most of the code, including the core enforcement pipeline in Python, with my teammates helping.',
      results: [
        { value: '1st', label: 'Place at OSSOME HACKS 3.0, security track' },
        { value: '10', label: 'Pipeline layers, 4 of them with no model calls' },
        { todo: 'Add attack-block rate, false positives and latency once the ENFORX eval harness reports them.' },
      ],
    },
  },
  {
    id: 'chainflowx',
    index: '03',
    title: 'ChainFlowX',
    tagline: 'Supply-chain disruption tracker',
    category: 'Web',
    hue: '--accent-cyan',
    description: 'A live dashboard that traces how supply-chain disruptions spread across trade routes.',
    detail:
      'The dashboard ingests and classifies public events, propagates risk across a dependency graph, and visualizes chokepoints and rerouting options on an interactive 3D globe.',
    stack: ['React', 'globe.gl', 'GDELT', 'OpenAI-compatible API'],
    repository: 'https://github.com/Aswinmuthalraju/ChainFlowX',
    demo: 'https://chainflowx.vercel.app',
  },
  {
    id: 'os-vlab',
    index: '04',
    title: 'OS-VLab',
    tagline: 'Operating-systems virtual lab',
    category: 'Web',
    hue: '--accent-green',
    description: 'A virtual lab for experimenting with operating-system algorithms in the browser.',
    detail:
      'Students can run scheduling, memory, and deadlock simulations, inspect Gantt charts, and test their understanding with quizzes. Saved simulation states can be shared by permalink.',
    stack: ['React', 'TypeScript', 'Vite', 'Supabase'],
    repository: 'https://github.com/Aswinmuthalraju/OS_VLab',
    demo: 'https://osvlab-11669936-89798.web.app',
  },
]

export type CaseStudyProject = Project & { caseStudy: CaseStudy }

export const caseStudies = projects.filter((p): p is CaseStudyProject => Boolean(p.caseStudy))
export const otherProjects = projects.filter((p) => !p.caseStudy)
