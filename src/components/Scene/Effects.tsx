import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import type { QualityTier } from '@/store/useAppStore'

interface EffectsProps {
  qualityTier: QualityTier
}

export default function Effects({ qualityTier }: EffectsProps) {
  if (qualityTier === 'low') return null

  return (
    <EffectComposer multisampling={qualityTier === 'high' ? 2 : 0}>
      <Bloom
        intensity={qualityTier === 'high' ? 0.85 : 0.5}
        luminanceThreshold={0.35}
        luminanceSmoothing={0.25}
        mipmapBlur
      />
      <Vignette eskil={false} offset={0.25} darkness={0.65} />
    </EffectComposer>
  )
}
