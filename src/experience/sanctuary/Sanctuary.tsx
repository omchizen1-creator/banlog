'use client'

import { PALETTE } from '../scene.config'
import { CastleLivingAtmosphere } from './CastleLivingAtmosphere'
import { LiveFX } from './LiveFX'
import { PhotorealStage } from './PhotorealStage'

/**
 * Living Illustration Castle Sanctuary:
 * - Preserves the approved Gothic Castle & hinged sculpted golden Owl Door
 * - Replaces the rejected procedural 3D flying owl with the hidden stationary Origami Owl
 * - Adds real Tehran solar lighting, Persian seasonal variants, and world-anchored micro-animations
 */
export function Sanctuary() {
  return (
    <>
      <color attach="background" args={[PALETTE.ink]} />
      <ambientLight intensity={0.45} />
      <PhotorealStage />
      <LiveFX />
      <CastleLivingAtmosphere />
    </>
  )
}
