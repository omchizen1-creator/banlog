'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import type { PointLight } from 'three'
import { COLORS, GATE_ANIMATION_WINDOW, GATE_LANTERNS, MODELS } from '../scene.config'
import { prepareModel } from '../lib/prepareModel'
import { useScrubbedAnimation } from '../lib/useScrubbedAnimation'
import { useScrollStore } from '../../scroll/store'
import { Lantern } from '../effects/Lantern'
import { PortalGate } from '../effects/PortalGate'
import { Safe } from '../lib/Safe'
import assetsStatus from '../../generated/assets-status.json'

function CastleMesh() {
  const { url } = MODELS.castle
  const gltf = useGLTF(url)
  const scene = useMemo(() => prepareModel(gltf.scene, { envIntensity: 0.9 }), [gltf.scene])
  useScrubbedAnimation(gltf.animations, scene, GATE_ANIMATION_WINDOW)
  return <primitive object={scene} />
}

export function CastleEntrance() {
  const { position, rotationY } = MODELS.castle

  // The emerald seal swells with dread as we tremble toward the gate, bursts on opening, then softens inside.
  const seal = useRef<PointLight>(null)
  const lanternLights = useRef<(PointLight | null)[]>([])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const p = useScrollStore.getState().progress

    if (seal.current) {
      const approach = Math.min(1, Math.max(0, (p - 0.1) / 0.3))
      const burst = Math.sin(Math.min(1, Math.max(0, (p - 0.36) / 0.22)) * Math.PI)
      const pulse = 0.85 + Math.sin(t * 2.6) * 0.15
      seal.current.intensity = (65 + approach * 260 + burst * 420) * pulse
    }

    // Subtle organic candle flicker on the corridor lanterns
    lanternLights.current.forEach((light, idx) => {
      if (!light) return
      const base = GATE_LANTERNS[idx].tone === 'amber' ? 68 : 48
      const flicker = 0.88 + Math.sin(t * (5.2 + idx * 0.7) + idx * 1.9) * 0.08 + Math.cos(t * 11.3 + idx) * 0.04
      light.intensity = base * flicker
    })
  })

  return (
    <group position={position} rotation-y={rotationY}>
      {assetsStatus.castle_entrance && (
        <Safe name="castle_entrance">
          <CastleMesh />
        </Safe>
      )}

      {/* Volumetric glowing gate veil that parts open as the viewer enters */}
      <PortalGate />

      <pointLight ref={seal} position={[0, 8, 4.5]} color={COLORS.emerald} distance={56} decay={2} />

      {GATE_LANTERNS.map((l, i) => (
        <group key={i} position={l.position}>
          {assetsStatus.lantern && (
            <Safe name="lantern">
              <Lantern tone={l.tone} />
            </Safe>
          )}
          <pointLight
            ref={(el) => {
              lanternLights.current[i] = el
            }}
            color={l.tone === 'amber' ? COLORS.amber : COLORS.emerald}
            intensity={l.tone === 'amber' ? 68 : 48}
            distance={24}
            decay={2}
          />
        </group>
      ))}
    </group>
  )
}

if (assetsStatus.castle_entrance) {
  useGLTF.preload(MODELS.castle.url)
}
