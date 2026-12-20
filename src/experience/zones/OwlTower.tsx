'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import type { PointLight } from 'three'
import { COLORS, MODELS, TOWER_HEIGHT } from '../scene.config'
import { prepareModel } from '../lib/prepareModel'
import { OwlFlock } from '../effects/OwlFlock'
import { FloatingScrolls } from '../effects/FloatingScrolls'
import { Safe } from '../lib/Safe'
import { useScrollStore } from '../../scroll/store'
import assetsStatus from '../../generated/assets-status.json'

function TowerMesh() {
  const { rotationY, url } = MODELS.tower
  const gltf = useGLTF(url)
  const scene = useMemo(() => prepareModel(gltf.scene, { envIntensity: 1.05 }), [gltf.scene])
  return (
    <group rotation-y={rotationY}>
      <primitive object={scene} />
    </group>
  )
}

export function OwlTower() {
  const { position } = MODELS.tower

  // Emerald beacon at the crown breathes and brightens as we climb.
  const crown = useRef<PointLight>(null)
  useFrame((state) => {
    if (!crown.current) return
    const p = useScrollStore.getState().progress
    const climb = Math.min(1, Math.max(0, (p - 0.5) / 0.45))
    crown.current.intensity = (120 + climb * 900) * (0.9 + Math.sin(state.clock.elapsedTime * 1.4) * 0.1)
  })

  return (
    <group position={position}>
      {assetsStatus.owl_tower && (
        <Safe name="owl_tower">
          <TowerMesh />
        </Safe>
      )}

      <pointLight ref={crown} position={[0, TOWER_HEIGHT * 0.92, 0]} color={COLORS.emerald} distance={70} decay={2} />
      <pointLight position={[6, TOWER_HEIGHT * 0.45, 6]} color={COLORS.amber} intensity={260} distance={30} decay={2} />
      <pointLight position={[-6, TOWER_HEIGHT * 0.7, -4]} color={COLORS.amber} intensity={200} distance={26} decay={2} />

      {assetsStatus.owl && (
        <Safe name="owl">
          <OwlFlock />
        </Safe>
      )}
      {assetsStatus.scroll && (
        <Safe name="scroll">
          <FloatingScrolls />
        </Safe>
      )}
    </group>
  )
}

if (assetsStatus.owl_tower) {
  useGLTF.preload(MODELS.tower.url)
}
