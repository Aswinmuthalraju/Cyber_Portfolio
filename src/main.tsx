import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { preloadSceneAssets } from '@/hooks/useQualityTier'
import App from './App.tsx'

// Before React renders anything. The character GLB and the Draco decoder are on nobody's
// critical rendering path but they gate how long the loader is on screen, and they are
// independent of the JS that will eventually consume them — so start them now and let them
// overlap the scene chunk's own download instead of queueing behind it.
preloadSceneAssets()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
