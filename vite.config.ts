import path from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

/**
 * Vendor bucketing. The goal is not pretty chunk names — it is that the ENTRY chunk contains
 * only what the first paint needs (React + the DOM UI), and that everything WebGL lands behind
 * the `lazy(() => import('SceneCanvas'))` boundary in App.tsx so index.html never modulepreloads
 * it. `src/animations/sections.ts` exists to keep that boundary intact; see the note in it.
 *
 * Splitting three from @react-three/postprocessing also means a change to app code never
 * invalidates the ~250KB three chunk in a returning visitor's cache.
 */
/**
 * Packages the eager (non-lazy) tree imports. Every one of these MUST be named explicitly.
 *
 * A package left unassigned here is one the bundler places by its own heuristics, and for a
 * package shared between the entry and the lazy scene chunk (zustand is imported by both the
 * store and every scene component; lenis by useScrollProgress) it picks the WebGL vendor chunk.
 * The entry then statically imports that chunk, index.html modulepreloads it and everything it
 * pulls in, and three.js is back on the critical path through the side door — which is exactly
 * what happened before this list existed.
 */
const EAGER_PACKAGES = ['react', 'react-dom', 'scheduler', 'use-sync-external-store', 'zustand', 'lenis']

function vendorChunk(id: string): string | undefined {
  if (!id.includes('node_modules')) return undefined
  // Order matters: @react-three/* and three-stdlib both contain the substring "three".
  if (id.includes('node_modules/@react-three/') || id.includes('node_modules/three-stdlib/')) {
    return 'r3f-vendor'
  }
  if (id.includes('node_modules/postprocessing/')) return 'postprocessing-vendor'
  if (id.includes('node_modules/three/')) return 'three-vendor'
  if (EAGER_PACKAGES.some((pkg) => id.includes(`node_modules/${pkg}/`))) return 'app-vendor'
  return undefined
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  build: {
    // Every browser that can run WebGL2 + the ES modules this ships already parses ES2022.
    // Lifting the target off Vite's default drops async/spread/optional-chaining downleveling
    // across three.js and the app alike.
    target: 'es2022',
    cssMinify: true,
    // <link rel="modulepreload"> is supported everywhere this site can actually run; the
    // polyfill Vite otherwise inlines into the entry is dead weight on the critical path.
    modulePreload: { polyfill: false },
    // The 3D chunk is legitimately large and loads off the critical path — the default 500KB
    // warning is noise here, not a signal.
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: vendorChunk,
      },
    },
  },
})
