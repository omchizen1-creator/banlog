'use client'

import { Bloom, EffectComposer, Noise, ToneMapping, Vignette } from '@react-three/postprocessing'
import { BlendFunction, ToneMappingMode } from 'postprocessing'

/**
 * Suho-inspired dark sanctuary filmic grade:
 * HDR Bloom (candle flames, owl seal, door light) → AgX ToneMapping → subtle film grain → deep vignette.
 */
export function Effects({ lowFx = false }: { lowFx?: boolean }) {
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom
        mipmapBlur
        intensity={lowFx ? 0.95 : 1.15}
        luminanceThreshold={0.95}
        luminanceSmoothing={0.28}
        radius={lowFx ? 0.68 : 0.78}
      />
      <ToneMapping mode={ToneMappingMode.AGX} />
      <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.24} />
      <Vignette eskil={false} offset={0.2} darkness={0.78} />
    </EffectComposer>
  )
}
