import path from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Group shared UI dependencies together so the entry never preloads WebGL libraries.
const EAGER_PACKAGES = ['react', 'react-dom', 'scheduler', 'use-sync-external-store', 'zustand']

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
