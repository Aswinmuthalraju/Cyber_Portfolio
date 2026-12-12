# Portfolio status (Phase 0)

Checked on 2026-12-12 from the code on `main` (commit 53126bf) and by running it, not from the README.

## How it was checked

| Check | Command | Result |
|---|---|---|
| Install | `npm ci` (locked versions) | OK |
| Type-check + build | `npm run build` (`tsc -b && vite build`) | OK. One warning: the lazy 3D chunk `r3f-vendor` is 971 KB (260 KB gzip), over the 900 KB limit set in `vite.config.ts` |
| Lint | `npm run lint` (oxlint) | OK, 0 findings |
| Tests | `npm test` (node:test) | 10 of 10 pass |
| Secrets scan | grep for keys, tokens, passwords, `sk-`, `ghp_`, `AKIA`, Supabase URLs | None found. The site has no backend and no API keys |
| Visual check | Screenshots at desktop and phone widths | **Not possible here.** This environment has no local browser, and its browser cannot open `localhost`. See "Blocked" below |

## What works

- React 19 + Vite 8 + Tailwind 4 single page. Text content renders without waiting for WebGL: the 3D scene (`SceneCanvas`) is `React.lazy` and sits in its own chunk.
- Galaxy + Cyber robot scene with a quality tier (low / medium / high) and a frame-rate fallback; the low tier loads a smaller model (`cyber-mobile.glb`, 735 KB vs 1.9 MB).
- `prefers-reduced-motion`: the scene is not mounted at all, CSS animations are cut to ~0 ms, the typewriter shows static text, the custom cursor is off.
- WebGL failure: `SceneErrorBoundary` + context-loss handler drop the scene and leave the content usable.
- Skip link, focusable sections, `aria-pressed` filter tabs, 44 px touch targets on links, labelled contact form.
- Contact form is honest: it opens the visitor's mail app (`mailto:`) instead of pretending to send.
- Vercel headers: strict CSP, `nosniff`, `frame-ancestors 'none'`, long cache for hashed assets.
- Content data lives in `src/data/*.ts`; hero stats are derived from data, not hard-coded numbers.

## What is broken, weak or misleading

1. **Recruiter path is slow.** Section order is Hero → About → Skills → Projects, so the projects are the 4th screen. The hero CTA "Explore My Universe" does not say where it goes.
2. **On phones and portrait screens every section reserves 39 % of the screen height** (`index.css`, `main[data-scene="true"] [data-section]`) as a stage for Cyber, and the hero starts 30 % down. On a phone, content sits below a large empty band on every screen. Needs a visual check.
3. **Hero text arrives late.** Each hero line starts at `opacity: 0` with a blur and staggered delays up to 1.15 s; the role line is a typewriter that cycles, so a quick visitor can see half a sentence.
4. **ArchAdapt is shown as a solo project.** Card copy says "I built…", but it is a team project (repo contributors include Naveen-2006-stack and Sanjai-Rajan). No team credit on the site.
5. **ArchAdapt links.** "Live demo" points to `archadapt.vercel.app`; the repo's homepage field and the live product are `archadapt.site`. The ArchAdapt repository is **private**, so the "Source code" link gives recruiters a 404.
6. **ArchAdapt stack is incomplete.** The card omits the AI core (Google Gemini planner with a deterministic rule-planner fallback and a geometric validator), which is what makes it an AI project.
7. **No case studies.** Projects are cards with a one-line description and a hidden "Problem & solution" paragraph. Nothing shows problem → design → my role → results for ArchAdapt or ENFORX.
8. **Positioning.** Role line is "Frontend Developer / UI-UX Developer" while the two flagship projects are AI systems. Not changed without your word (see questions).
9. **No CV / LinkedIn link** anywhere. The meta tags have no `og:image`.
10. **Vendor split no longer works as the config comment claims.** Under Vite 8 / Rolldown, `three`, `@react-three/*` and `postprocessing` all land in one 971 KB `r3f-vendor` chunk. It is lazy, so it does not block first paint, but phones still download it.
11. **Scene starts loading immediately**, competing with fonts and the main bundle on slow phones. No Save-Data / slow-network opt-out.
12. **Tests cover animation maths only.** Nothing checks content facts, links, or that every section has a heading.
13. **README** says "Use Node.js 24" but `package.json` has no `engines` field; builds also work on Node 22.

## README claims the code does not support

- None found that are false. The README is short and accurate about structure. It does not describe what the site is for or how to edit content, and it does not mention the private ArchAdapt repo link problem.

## Committed secrets

- None. (Contact email and phone number are intentionally public in `src/data/profile.ts`; listing the phone number on a public site is your call.)

## Ranked to-do (what Phase 3 will do, in order)

1. Hero: static, instant role line; one-line summary; clear CTAs ("View case studies", email, GitHub); a "Featured work" strip linking straight to ArchAdapt and ENFORX. Goal: name, focus, top projects and contact visible in the first screen.
2. Move Projects to directly after the hero (re-author the Cyber spline so the path stays monotonic; update section numbers and tests).
3. ArchAdapt and ENFORX case studies: problem, design, role, results. Only facts verifiable from the two repos or stated by you; unknowns marked TODO (shown in dev builds only, hidden in production so nothing false ships).
4. Fix ArchAdapt team credit, live link (`archadapt.site`), and the private-repo source link.
5. Load the 3D scene after the page is idle, and skip it on Save-Data / 2G connections (CSS backdrop stays).
6. Shorten hero entrance animation (no blur, short delays).
7. Content tests: case-study facts, link sanity, no "TODO" text in production render data.
8. README: what the site is, how to edit content, how to check.
9. (Needs a visual check first) reduce the phone "stage" band; `og:image`; CV/LinkedIn link once you send them.

## Blocked

- **Screenshots at desktop and phone widths.** No local browser is installed, browser downloads are disabled in this environment, and the remote browser cannot open `localhost`. Publishing the build to a hosted preview would be a deploy, which you ruled out. Options: you run `npm run dev` and look, or you allow a Vercel preview deployment of the branch and I check it.
