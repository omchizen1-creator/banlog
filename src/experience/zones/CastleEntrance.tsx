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

  // The emerald seal at the gate swells as the camera approaches, then releases as we pass through.
  const seal = useRef<PointLight>(null)
  useFrame((state) => {
    if (!seal.current) return
    const p = useScrollStore.getState().progress
    const approach = Math.min(1, Math.max(0, (p - 0.08) / 0.18))
    const passed = Math.min(1, Math.max(0, (p - 0.28) / 0.06))
    const pulse = 0.85 + Math.sin(state.clock.elapsedTime * 2.2) * 0.15
    seal.current.intensity = (40 + approach * 260) * (1 - passed * 0.8) * pulse
  })

  return (
    <group position={position} rotation-y={rotationY}>
      {assetsStatus.castle_entrance && (
        <Safe name="castle_entrance">
          <CastleMesh />
        </Safe>
      )}

      <pointLight ref={seal} position={[0, 7, 4]} color={COLORS.emerald} distance={48} decay={2} />

      {GATE_LANTERNS.map((l, i) => (
        <group key={i} position={l.position}>
          {assetsStatus.lantern && (
            <Safe name="lantern">
              <Lantern tone={l.tone} />
            </Safe>
          )}
          <pointLight
            color={l.tone === 'amber' ? COLORS.amber : COLORS.emerald}
            intensity={l.tone === 'amber' ? 65 : 42}
            distance={22}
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
