import { BlendFunction } from 'postprocessing'
import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing'
import type { QualityTier } from '@/store/useAppStore'

interface EffectsProps {
  qualityTier: QualityTier
}

export default function Effects({ qualityTier }: EffectsProps) {
  if (qualityTier === 'low') return null

  const isHigh = qualityTier === 'high'

  return (
    <EffectComposer multisampling={isHigh ? 2 : 0}>
      {/* Lower threshold + more radius than before: the nebula shader now pushes its filament
          veins and dense cores past 1.0 on purpose, and this is the pass that turns that into
          visible glow. A high threshold left all of it clipped flat, which is a large part of
          why the colours never read as vivid. */}
      <Bloom
        intensity={isHigh ? 0.9 : 0.65}
        luminanceThreshold={0.3}
        luminanceSmoothing={0.4}
        radius={isHigh ? 0.78 : 0.7}
        mipmapBlur
      />
      {/* Very fine grain. Two jobs: it hides the last of the 8-bit banding in the wide, smooth
          falloffs (the in-shader dither handles it per-cloud, this catches what survives the
          composite), and it gives the whole frame a slight film texture so the clouds sit in the
          image instead of on top of it. Keep it low — above ~0.06 it reads as video noise. */}
      <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.05} />
      {/* Lifted from 0.65 darkness / 0.25 offset. The old vignette ate the outer third of the
          frame, which is exactly where the clouds have their most interesting edges. */}
      <Vignette eskil={false} offset={0.32} darkness={0.46} />
    </EffectComposer>
  )
}
