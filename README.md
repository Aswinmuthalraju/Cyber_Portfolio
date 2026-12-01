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

- [Selected work](src/data/projects.ts) lists the featured project first, followed by the other case studies. Each card links to the source and includes a live demo where available.
- [Section order](src/animations/sections.ts) controls the page layout, navigation, and Cyber spline.
- [The scroll timeline](src/animations/scrollTimeline.ts) maps native scrolling and measured section boundaries to the active section and spline position. Cyber holds each section’s position and travels as the next section approaches.
- The camera follows Cyber’s rendered position. Section-specific animation sequences live in [cyberStates.ts](src/components/Cyber/cyberStates.ts). The tests check the authored spline positions and the clips in both model files.
- The scene loads separately from the content. The 3D toggle, reduced-motion preference, and WebGL fallback all leave navigation, projects, and contact available.

The production build outputs to `dist/`. Vercel headers and static asset caching are configured in [vercel.json](vercel.json).

## Background photograph

The desktop and portrait backgrounds are perspective crops of [The Milky Way panorama](https://www.eso.org/public/images/eso0932a/) by ESO/S. Brunier, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The crops were color-graded and compressed for the web.
