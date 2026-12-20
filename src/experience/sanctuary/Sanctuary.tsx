'use client'

import { PALETTE } from '../scene.config'
import { Candles } from './Candles'
import { Chains } from './Chains'
import { Corridor } from './Corridor'
import { DustEmbers } from './DustEmbers'
import { OwlDoor } from './OwlDoor'
import { preloadPbr } from './textures'

preloadPbr()

/**
 * The complete dark Suho-grade "Owl Sanctuary" corridor.
 * Pitch-black abyssal fog, textured stone architecture, 388 stair blocks,
 * 38 flickering candles, 91 hanging iron chain links, 1,900 particles,
 * and the monumental Owl Door leaking volumetric light.
 */
export function Sanctuary() {
  return (
    <>
      <color attach="background" args={[PALETTE.ink]} />
      <fogExp2 attach="fog" args={[PALETTE.ink, 0.034]} />

      {/* Subtle cold moonlight/abyssal fill so stone reliefs and iron chains stay legible */}
      <hemisphereLight args={['#4f6e91', '#0d1018', 0.58]} />

      {/* Emerald rim light grazing down the colonnade and stairs from the portal */}
      <directionalLight position={[0, 12, -16]} intensity={1.15} color={PALETTE.emerald} />

      <Corridor />
      <OwlDoor />
      <Candles />
      <Chains />
      <DustEmbers />
    </>
  )
}
