'use client'

import { PALETTE } from '../scene.config'
import { CastleOwlGuide } from '../owl/CastleOwlGuide'
import { LiveFX } from './LiveFX'
import { PhotorealStage } from './PhotorealStage'

/**
 * Photorealistic 3D Depth-Displaced Owl Sanctuary:
 * Preserves the approved Gothic Castle & hinged sculpted Owl Door,
 * now guided by the original Living 3D BANLOG Owl companion.
 */
export function Sanctuary() {
  return (
    <>
      <color attach="background" args={[PALETTE.ink]} />
      <ambientLight intensity={0.42} />
      <directionalLight position={[-4, 7, 10]} intensity={1.35} color="#dbeafe" />
      <directionalLight position={[5, 3, -4]} intensity={0.65} color="#2dffb0" />
      <PhotorealStage />
      <LiveFX />
      <CastleOwlGuide />
    </>
  )
}
