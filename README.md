# Aswin Muthalraju — Portfolio

An interactive galaxy portfolio. A 3D character ("Cyber") travels a spline through a WebGL starfield as you scroll, landing in each section with its own animation choreography — built as a single persistent scene behind normal, accessible page content.

## Stack

- **React 19 + TypeScript + Vite** — app shell and build
- **Three.js via @react-three/fiber + drei** — persistent background scene (starfields, shader nebulae, Milky Way band, shooting stars, the Cyber character)
- **Lenis** — smooth scrolling, driving all scene state
- **Zustand** — app state (scroll progress, section, quality tier)
- **Tailwind CSS 4** — page content styling

## Architecture notes

- One fixed `<Canvas>` renders behind the DOM content; sections are `pointer-events: none` shells with interactive inner columns, so clicks and drags in the empty space reach Cyber.
- Scroll state flows through the Zustand store, but fast-changing values (`scrollProgress`, `sectionProgress`) are read via `getState()` inside `useFrame`/transient subscriptions — never reactive React subscriptions — so scrolling causes zero React re-renders.
- A quality tier (`high`/`medium`/`low`) is detected from the GPU and live FPS, scaling star counts, nebula shader cost, pixel ratio, and which character model loads (`public/models/cyber.glb` vs `cyber-mobile.glb`). Reduced-motion preference swaps Lenis for native scrolling and freezes ambient animation.
- Character animation clips are authored as Blender Actions and exported per-clip into the GLBs; `CyberController` sequences entrance/idle clips per section.

## Development

```bash
npm install
npm run dev       # local dev server
npm run build     # typecheck + production build
npm run preview   # serve the production build
npm run lint      # oxlint
```

## Deployment

Static build (`dist/`), deployed on Vercel. `vercel.json` sets security headers (CSP, frame/content-type/referrer policies).
