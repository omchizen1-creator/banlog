'use client'

import { PALETTE } from '../scene.config'
import { LiveFX } from './LiveFX'
import { PhotorealStage } from './PhotorealStage'

/**
 * Photorealistic 3D Depth-Displaced Owl Sanctuary:
 * Combines the depth-displaced Gothic Castle & hinged 3D sculpted Owl Door
 * with live WebGL flames, lanterns, pulsing emerald seam, mist & 3D particles.
 */
export function Sanctuary() {
  return (
    <>
      <color attach="background" args={[PALETTE.ink]} />
      <ambientLight intensity={0.28} />
      <PhotorealStage />
      <LiveFX />
    </>
  )
}
