'use client'

import { Bloom, DepthOfField, EffectComposer, Noise, ToneMapping, Vignette } from '@react-three/postprocessing'
import { BlendFunction, ToneMappingMode } from 'postprocessing'
import { focusTarget } from './camera/CameraRig'

/**
 * Cinematic grade, in order:
 * HDR bloom (only emissive > 1 glows) → DOF following the camera's look target
 * → AgX filmic tonemapping → film grain → vignette.
 * Two explicit composer variants (EffectComposer dislikes conditional children).
 */
export function Effects({ lowFx = false }: { lowFx?: boolean }) {
  if (lowFx) {
    return (
      <EffectComposer multisampling={0} enableNormalPass={false}>
        <Bloom mipmapBlur intensity={0.75} luminanceThreshold={1} luminanceSmoothing={0.25} radius={0.7} />
        <ToneMapping mode={ToneMappingMode.AGX} />
        <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.28} />
        <Vignette eskil={false} offset={0.22} darkness={0.7} />
      </EffectComposer>
    )
  }
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom mipmapBlur intensity={0.85} luminanceThreshold={1} luminanceSmoothing={0.25} radius={0.75} />
      <DepthOfField target={focusTarget} focalLength={0.035} bokehScale={2.6} height={540} />
      <ToneMapping mode={ToneMappingMode.AGX} />
      <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.32} />
      <Vignette eskil={false} offset={0.22} darkness={0.72} />
    </EffectComposer>
  )
}
