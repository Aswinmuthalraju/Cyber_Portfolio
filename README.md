# Aswin Muthalraju — Portfolio

A React and TypeScript portfolio that uses Cyber, a 3D character, to guide visitors from the introductory section through selected work and contact.

## Development

Use Node.js 24 and install the locked dependency versions.

```bash
npm ci
npm run dev
npm run lint
npm test
npm run build
npm run preview
```

## Content and scene

- [Selected work](src/data/projects.ts) holds every project. Entries with a `caseStudy` (ArchAdapt AI and ENFORX) render as full case studies right after the hero: problem, design, how it works, role and team, results. The rest render as cards under More projects.
- Only verified facts go in as plain text. A fact that is not confirmed yet is written as `{ todo: '...' }` (a `PendingFact`). It shows as a dashed TODO note in `npm run dev` and is left out of production builds. [The content tests](tests/content.test.mjs) fail if unconfirmed text slips in as plain copy.
- ArchAdapt AI is a team project with a private repository, so it lists the team and links the live site, not the source.
- [Section order](src/animations/sections.ts) controls the page layout, navigation, and Cyber spline.
- [The scroll timeline](src/animations/scrollTimeline.ts) maps native scrolling and measured section boundaries to the active section and spline position. Cyber holds each section’s position and travels as the next section approaches.
- The camera follows Cyber’s rendered position. Section-specific animation sequences live in [cyberStates.ts](src/components/Cyber/cyberStates.ts). The tests check the authored spline positions and the clips in both model files.
- The scene loads separately from the content, after the page has loaded and the browser is idle ([useDeferredScene](src/hooks/useDeferredScene.ts)). It is skipped for reduced motion, Save-Data and 2G connections. Every fallback leaves navigation, work, and contact available.

The production build outputs to `dist/`. Vercel headers and static asset caching are configured in [vercel.json](vercel.json).
