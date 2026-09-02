import { BlendFunction } from 'postprocessing'
import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing'
import type { QualityTier } from '@/store/useAppStore'

interface EffectsProps {
  qualityTier: QualityTier
}

export default function Effects({ qualityTier }: EffectsProps) {
  const isHigh = qualityTier === 'high'
  const isLow = qualityTier === 'low'

  // The low tier keeps Bloom and Vignette. It used to return null outright, which meant a tier
  // step-down didn't just make the scene cheaper, it visibly turned the lights off mid-session:
  // every glow in the frame disappearing at once. Bloom with mipmapBlur is not the expensive
  // part of this frame — the grain pass and MSAA are what get dropped here.
  return (
    <EffectComposer multisampling={isHigh ? 2 : 0}>
      {/* Lower threshold + more radius than before: the nebula shader now pushes its filament
          veins and dense cores past 1.0 on purpose, and this is the pass that turns that into
          visible glow. A high threshold left all of it clipped flat, which is a large part of
          why the colours never read as vivid. */}
      <Bloom
        intensity={isHigh ? 0.9 : isLow ? 0.55 : 0.65}
        luminanceThreshold={0.3}
        luminanceSmoothing={0.4}
        radius={isHigh ? 0.78 : 0.7}
        mipmapBlur
      />
      {/* Very fine grain. Two jobs: it hides the last of the 8-bit banding in the wide, smooth
          falloffs (the in-shader dither handles it per-cloud, this catches what survives the
          composite), and it gives the whole frame a slight film texture so the clouds sit in the
          image instead of on top of it. Keep it low — above ~0.06 it reads as video noise. */}
      {!isLow && <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.05} />}
      {/* Lifted twice now, from 0.65/0.25 to 0.46/0.32 to this. The vignette darkens the frame
          edge by definition, so it compounds with the natural density falloff at the edge of a
          cloud — the two together were reading as "the left 10-15% is still black" even once
          clouds were actually placed there. Kept only as a gentle centre-weighting. */}
      <Vignette eskil={false} offset={0.45} darkness={0.3} />
    </EffectComposer>
  )
}
