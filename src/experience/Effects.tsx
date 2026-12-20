'use client'

import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'

/**
 * Preserves the exact cinema color grade of the photorealistic artwork while
 * adding subtle HDR Bloom (emerald brazier flames, door seam, lanterns),
 * organic film grain, and deep edge vignette.
 */
export function Effects({ lowFx = false }: { lowFx?: boolean }) {
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom
        mipmapBlur
        intensity={lowFx ? 0.55 : 0.72}
        luminanceThreshold={0.96}
        luminanceSmoothing={0.3}
        radius={0.68}
      />
      <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.14} />
      <Vignette eskil={false} offset={0.28} darkness={0.55} />
    </EffectComposer>
  )
}
