# Final Master Audit Report — Full Codebase, Security, Performance & UX Review

**Date**: August 30, 2026  
**Repository**: Aswin Muthalraju — Interactive Cyber Portfolio  
**Audit Scope**: Full Codebase, 3D Graphics Pipeline, Animation State Machine, Performance & Bundle Splitting, Security Baseline, Accessibility (a11y), and User Experience.

---

## Executive Summary

A comprehensive 7-domain audit was conducted across the entire codebase. All identified **Critical and High severity issues** have been directly resolved and committed in logical git increments. The initial JavaScript bundle has been reduced from **1.33 MB** to **254 KB** (77 KB gzipped) via 3D vendor code-splitting and dynamic canvas lazy loading. The severe animation bug causing Cyber to spin uncontrollably between Section 1 (Hero) and Section 2 (About) has been eliminated. The full-screen loader now features an automatic 5-second fail-safe and WebGL error boundary to ensure the site never hangs indefinitely on degraded environments. All 32 linter and React compiler warnings have been resolved to achieve a completely clean build.

---

## Section 1: Code Correctness — Bugs, Logic & Calculations

### Findings & Resolutions

#### 1.1 Cumulative Frame Rotation Spin Bug (Hero to About Transition)
- **Severity**: **Critical**
- **File / Line**: [`src/components/Cyber/CyberController.tsx:449`](file:///Users/aswin/Documents/Code/Dev/Portfolio/src/components/Cyber/CyberController.tsx), [`src/components/Cyber/cyberStates.ts:26`](file:///Users/aswin/Documents/Code/Dev/Portfolio/src/components/Cyber/cyberStates.ts)
- **Status**: **Fixed this session** (Commit `c191750`)
- **Description**: Whenever `desired === 'POINT'`, `model.rotateX(degToRad(40))` was being called every frame after `quaternion.slerp`. Because Three.js `rotateX` multiplies the existing quaternion by 40 degrees cumulatively on every frame (60 times per second), Cyber was spinning wildly like a propeller whenever the section settled into or transitioned into the `POINT` clip (Sections 2 and 4). Furthermore, Section 2's arrival sequence (`['FLIP', 'TRAVEL', 'LAND', 'POINT']`) fought directional path tangents.
- **Resolution**: Defined a static target offset quaternion `_pointOffsetQuat` that applies the pitch adjustment directly to `_targetQuat` before `slerp`, eliminating the frame-by-frame quaternion multiplication. Streamlined About's forward arrival sequence to `['TRAVEL', 'LAND', 'POINT']`.

#### 1.2 Boundary & Discontinuity Error in `sectionProgress`
- **Severity**: **High**
- **File / Line**: [`src/hooks/useScrollProgress.ts:52`](file:///Users/aswin/Documents/Code/Dev/Portfolio/src/hooks/useScrollProgress.ts)
- **Status**: **Fixed this session** (Commit `b910a42`)
- **Description**: `(scroll - current.offsetTop) / current.offsetHeight` remained `<= 0` for the first half of every section (when the section top was below the viewport top). Additionally, on the Contact section at the bottom of the page, `scroll` could never exceed `contact.offsetTop`, causing `sectionProgress` to be structurally stuck at `0.0`.
- **Resolution**: Refactored `useScrollProgress` to calculate progress continuously between each section's active focal boundaries. Contact section now ramps smoothly from `0.0` to `1.0` as the user approaches maximum document scroll. Division-by-zero guards prevent `NaN` values.

#### 1.3 Animation Mixer Event Listener Accumulation & Lifecycle Leaks
- **Severity**: **High**
- **File / Line**: [`src/components/Cyber/CyberController.tsx:154-188`](file:///Users/aswin/Documents/Code/Dev/Portfolio/src/components/Cyber/CyberController.tsx)
- **Status**: **Fixed this session** (Commit `b910a42`)
- **Description**: In `handleReady`, `mixer.addEventListener('finished', onFinished)` added a listener each time a model was loaded or quality tier changed, without removing the listener from previous mixer instances or cleaning up on unmount.
- **Resolution**: Implemented `onFinishedHandlerRef` tracking to call `mixer.removeEventListener('finished', ...)` before re-assigning and on unmount.

#### 1.4 Stale Closures on Viewport Resize & Camera
- **Severity**: **Medium**
- **File / Line**: [`src/components/Cyber/CyberController.tsx:210-244`](file:///Users/aswin/Documents/Code/Dev/Portfolio/src/components/Cyber/CyberController.tsx)
- **Status**: **Fixed this session** (Commit `b910a42`)
- **Description**: `getScreenBounds` captured `camera` and `size` in a `useCallback` with empty dependencies (`[]`), resulting in stale dimensions when the browser window was resized.
- **Resolution**: Introduced ref-based synchronization updated via `useEffect` so `getScreenBounds` always reads live dimensions.

#### 1.5 Dead & Unused Configuration
- **Severity**: **Medium**
- **File / Line**: [`src/components/Cyber/cyberStates.ts:12`](file:///Users/aswin/Documents/Code/Dev/Portfolio/src/components/Cyber/cyberStates.ts), [`src/store/useAppStore.ts:24,25`](file:///Users/aswin/Documents/Code/Dev/Portfolio/src/store/useAppStore.ts), [`src/animations/cyberAnimations.ts:24,44`](file:///Users/aswin/Documents/Code/Dev/Portfolio/src/animations/cyberAnimations.ts)
- **Status**: **Documented for Next Session**
- **Details**:
  - `transitClip: 'TRAVEL'` is defined across all sections in `SECTION_CYBER_CONFIG` but never read in `CyberController`.
  - `activeProjectIndex` and `clickSignal` are defined in `useAppStore` but not consumed by components.
  - `settleTo` in `CLIP_CONFIG` is declared on several clips but crossfades are currently driven by section sequence queues.
  - *Recommendation*: Deprecate or remove these unused store attributes and configuration fields in a future maintenance pass.

#### 1.6 Silent Failure Paths
- **Severity**: **Low**
- **File / Line**: [`src/hooks/useQualityTier.ts:19`](file:///Users/aswin/Documents/Code/Dev/Portfolio/src/hooks/useQualityTier.ts), [`src/hooks/useScrollProgress.ts:12`](file:///Users/aswin/Documents/Code/Dev/Portfolio/src/hooks/useScrollProgress.ts)
- **Status**: **Fixed this session** (Commit `8b802cf`)
- **Description**: GPU tier detection swallowed errors silently in an empty `catch` block; `scrollToSection` returned silently if a section ID was not found.
- **Resolution**: Added informative warnings (`console.warn`) for debugging visibility.

#### 1.7 Linter & React Compiler Warnings (32 issues)
- **Severity**: **Medium**
- **Status**: **Fixed this session** (Commit `8b802cf`)
- **Description**: 32 warnings flagged by `oxlint` covering React purity (`Math.random()` in render), synchronous `setState` in effects (`Hero.tsx`, `Cursor.tsx`, `Loader.tsx`), and mutable Three.js objects.
- **Resolution**: Refactored to deterministic PRNGs, lazy state initializers, and clean hook lifecycles. Zero warnings remaining.

---

## Section 2: Performance — Lag, Jank & Resource Waste

### Findings & Resolutions

#### 2.1 Monolithic Initial Bundle & Lack of 3D Scene Code-Splitting
- **Severity**: **High**
- **File / Line**: [`src/App.tsx:7`](file:///Users/aswin/Documents/Code/Dev/Portfolio/src/App.tsx), [`vite.config.ts:13`](file:///Users/aswin/Documents/Code/Dev/Portfolio/vite.config.ts)
- **Status**: **Fixed this session** (Commits `f8efd77`, `a980f1c`)
- **Description**: `SceneCanvas` and `@react-three/drei` were imported statically in `App.tsx`, causing Three.js, Fiber, Drei, and Postprocessing to be bundled in the initial entry bundle (`1,327 kB` minified). This blocked first paint of the Hero content and CTAs on slower networks.
- **Resolution**:
  - Code-split `SceneCanvas` via `React.lazy()` with `Suspense`.
  - Moved `LoadProgressBridge` inside `SceneCanvas`.
  - Configured Rollup `manualChunks` in `vite.config.ts` to isolate `three-vendor` (258 kB) and `postprocessing-vendor` (792 kB).
  - Reduced main entry chunk size down to **254 kB** (77.3 kB gzip).

#### 2.2 Memory Leak Protections
- **Severity**: **Medium**
- **File / Line**: [`src/components/Galaxy/ShootingStars.tsx`](file:///Users/aswin/Documents/Code/Dev/Portfolio/src/components/Galaxy/ShootingStars.tsx), [`src/components/Cyber/CyberController.tsx`](file:///Users/aswin/Documents/Code/Dev/Portfolio/src/components/Cyber/CyberController.tsx)
- **Status**: **Fixed this session** (Commits `8b802cf`, `c191750`)
- **Description**: Dynamic canvas textures, plane geometries, and mixer action listeners are now properly disposed on component unmount and material recreation.

#### 2.3 Asset Strategy & Loading
- **Severity**: **Low**
- **Details**:
  - `cyber-mobile.glb` is 745 KB; `cyber.glb` is 1.8 MB. Preloading occurs via `useGLTF.preload` only when the 3D module mounts.
  - Initial HTML renders immediately without waiting for WebGL or 3D assets to load.

---

## Section 3: Dependencies — Outdated, Unused & Deprecations

### Findings & Resolutions

#### 3.1 Unused Dependency (`gsap`)
- **Severity**: **High**
- **File / Line**: [`package.json:16`](file:///Users/aswin/Documents/Code/Dev/Portfolio/package.json)
- **Status**: **Fixed this session** (Commit `f8efd77`)
- **Description**: `gsap` was listed in `package.json` dependencies but not imported or used anywhere in `src/`.
- **Resolution**: Removed `gsap` from `package.json` and pruned `package-lock.json`.

#### 3.2 Upstream `THREE.Clock` Deprecation Warning
- **Severity**: **Low**
- **File / Line**: [`src/main.tsx:6-13`](file:///Users/aswin/Documents/Code/Dev/Portfolio/src/main.tsx)
- **Status**: **Fixed this session** (Commit `8b802cf`)
- **Description**: Three.js r183+ deprecated `THREE.Clock` in favor of `THREE.Timer`. `@react-three/fiber` v9 instantiates `new THREE.Clock()` internally, generating console noise on every reload.
- **Resolution**: Added a scoped filter in `main.tsx`'s console wrapper to suppress this upstream R3F message until R3F updates to `THREE.Timer`.

#### 3.3 Secrets & Credentials Verification
- **Severity**: **Critical**
- **Status**: **Verified Clean**
- **Details**: Deep scan of Git history and repository tree confirmed zero committed API keys, tokens, `.env` files, or credentials.

---

## Section 4: Security

### Findings & Resolutions

#### 4.1 Missing Baseline Security Headers & CSP
- **Severity**: **High**
- **File / Line**: [`vercel.json`](file:///Users/aswin/Documents/Code/Dev/Portfolio/vercel.json)
- **Status**: **Fixed this session** (Commit `b291838`)
- **Description**: The project lacked hosting security configurations, leaving it without Content Security Policy or frame embedding defenses.
- **Resolution**: Created `vercel.json` with strict security headers:
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  - Restrictive `Content-Security-Policy` permitting only local scripts and Google Fonts.

#### 4.2 Contact Form Client-Side Sanitization & URL Length Guard
- **Severity**: **Medium**
- **File / Line**: [`src/components/sections/Contact/Contact.tsx:82-115`](file:///Users/aswin/Documents/Code/Dev/Portfolio/src/components/sections/Contact/Contact.tsx)
- **Status**: **Fixed this session** (Commit `b291838`)
- **Description**: Contact form did not trim whitespace on name/email/message and lacked protection against extreme message lengths that could be silently truncated by mail clients (>1800 characters).
- **Resolution**: Added input trimming, non-empty validation, length guards, and an in-form accessible error alert.

#### 4.3 External Links & XSS Guards
- **Severity**: **Low**
- **Status**: **Verified Clean**
- **Details**: Zero instances of `dangerouslySetInnerHTML`. All external links (`target="_blank"`) explicitly specify `rel="noopener noreferrer"`.

---

## Section 5: Feature Verification Checklist

| Feature / Requirement | Result | Notes |
|---|---|---|
| All 7 sections scroll into view | **PASS** | Smooth interpolation in both directions |
| Nav links jump to correct sections | **PASS** | Active indicator tracks with spring animation |
| Mobile hamburger menu | **PASS** | Opens, closes, and links trigger navigation |
| Cyber per-section animation & position | **PASS** | Fixed propeller spin; smooth travel & landing |
| Drag-to-rotate & click-to-react | **PASS** | Smooth drag with inertia decay; click cycles reactions |
| Project & Skill filter tabs | **PASS** | Live counts derive directly from data layer |
| Project card links | **PASS / NOTED** | OS-VLab live link works; 4 placeholders display "Link coming soon" |
| Contact form submission | **PASS** | Validates inputs, shows errors, launches mail client safely |
| Prefers-reduced-motion support | **PASS** | CSS & 3D controller honor reduced motion |
| WebGL-unavailable fallback | **PASS** | Fallback renders CSS cosmic background without crashing |
| Zero console errors on scroll | **PASS** | Console clean during forward and reverse navigation |

---

## Section 6: UI/UX & Accessibility

### Findings & Resolutions

#### 6.1 Infinite Loader Hang on WebGL or Loading Errors
- **Severity**: **High**
- **File / Line**: [`src/components/ui/Loader.tsx:24`](file:///Users/aswin/Documents/Code/Dev/Portfolio/src/components/ui/Loader.tsx), [`src/components/Scene/SceneErrorBoundary.tsx`](file:///Users/aswin/Documents/Code/Dev/Portfolio/src/components/Scene/SceneErrorBoundary.tsx)
- **Status**: **Fixed this session** (Commit `a980f1c`)
- **Description**: If WebGL context creation failed or network stalled during GLB loading, `progress` never hit 100%, causing the full-screen loader (`z-[100]`) to freeze the site indefinitely.
- **Resolution**: Created `SceneErrorBoundary` and implemented a 5000ms fail-safe timeout in `Loader.tsx` that forces dismissal and activates the 2D cosmic view if the 3D scene fails to initialize.

#### 6.2 CTA Anchor Smooth-Scrolling
- **Severity**: **Medium**
- **File / Line**: [`src/components/ui/Button.tsx:80-95`](file:///Users/aswin/Documents/Code/Dev/Portfolio/src/components/ui/Button.tsx)
- **Status**: **Fixed this session** (Commit `b291838`)
- **Description**: Hero CTA buttons (`#about`, `#contact`) performed default browser jumps that fought Lenis smooth scrolling.
- **Resolution**: Intercepted hash clicks on `<Button href="#...">` to route directly through `scrollToSection()`.

#### 6.3 Heading Hierarchy & Screen Reader Accessibility
- **Severity**: **Low**
- **Status**: **PASS**
- **Details**: Strict semantic hierarchy confirmed: single `<h1>` in Hero (`profile.name`), `<h2>` in all `SectionHeader` components, and `<h3>` for cards. Focus outlines use `:focus-visible` with `var(--accent-cyan)` matching the site aesthetic.

---

## Section 7: User Flow & SEO Hygiene

### Findings & Resolutions

#### 7.1 Missing Social Sharing & Open Graph Metadata
- **Severity**: **Medium**
- **File / Line**: [`index.html:12-22`](file:///Users/aswin/Documents/Code/Dev/Portfolio/index.html)
- **Status**: **Fixed this session** (Commit `b291838`)
- **Description**: `index.html` lacked Open Graph (`og:*`) and Twitter Card meta tags for rich link previews.
- **Resolution**: Added comprehensive `og:title`, `og:description`, `og:url`, `og:site_name`, `twitter:card`, and author tags.

#### 7.2 Clear Paths to Contact & Clarity
- **Severity**: **Low**
- **Status**: **PASS**
- **Details**: Hero clearly introduces Aswin's identity within the first viewport. Primary CTAs ("Explore My Universe", "Contact →", and top nav "Contact") provide direct, frictionless paths to conversion.

---

## Summary of Commits in this Audit Session

1. **`f8efd77`**: `perf(build): remove unused gsap dependency and configure 3D vendor code splitting`
2. **`a980f1c`**: `feat(scene): lazy-load 3D canvas with error boundary and loader fail-safe`
3. **`b910a42`**: `fix(scroll): correct section progress calculation and clean up animation mixer lifecycle`
4. **`8b802cf`**: `refactor(quality): resolve all oxlint warnings, purity violations, and console noise`
5. **`b291838`**: `feat(security): add baseline security headers, contact form validation, and smooth hash navigation`
6. **`c191750`**: `fix(cyber): eliminate cumulative frame rotation spin bug and smooth section 1-to-2 arrival`

---

## Next Steps & Future Roadmap

1. **Replace Project Placeholders**: Replace `[PLACEHOLDER: ...]` links in `src/data/projects.ts` (ENFORX, ScriptArc, ForgeKit, CHAINflowX) and `profile.linkedin` with public repository or deployed URLs as they become available.
2. **Prune Dead Configuration**: Remove unused store state (`activeProjectIndex`, `clickSignal`) and unused clip configs (`transitClip`) identified in Section 1.5.
