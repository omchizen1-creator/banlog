'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { Group, MathUtils } from 'three'
import { MODELS, TOWER_HEIGHT, TOWER_LIFE_START } from '../scene.config'
import { prepareModel } from '../lib/prepareModel'
import { useScrollStore } from '../../scroll/store'

const COUNT = 16

const hash = (n: number) => {
  const x = Math.sin(n * 91.7 + 17.3) * 43758.5453123
  return x - Math.floor(x)
}

/** Glowing news parchments spiral up the tower — they foreshadow the HUD news cards. */
export function FloatingScrolls() {
  const gltf = useGLTF(MODELS.scroll.url)
  const items = useMemo(
    () =>
      Array.from({ length: COUNT }, (_, i) => {
        const t = i / COUNT
        return {
          obj: prepareModel(gltf.scene, { shadows: false, tint: { color: '#ffcf8a', intensity: 0.55 } }),
          angle: t * Math.PI * 4.2,
          radius: 9 + (i % 4) * 2.5,
          height: TOWER_HEIGHT * (0.22 + t * 0.72),
          spin: (hash(i * 2 + 1) - 0.5) * 0.6,
          seed: hash(i * 2 + 2) * 10,
        }
      }),
    [gltf.scene],
  )
  const group = useRef<Group>(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const p = useScrollStore.getState().progress
    const reveal = MathUtils.smoothstep(p, TOWER_LIFE_START, TOWER_LIFE_START + 0.12)
    if (group.current) {
      group.current.visible = reveal > 0.001
      group.current.rotation.y = t * 0.03
    }
    items.forEach((it, i) => {
      const local = MathUtils.clamp(reveal * 1.6 - i / COUNT * 0.6, 0, 1)
      it.obj.position.set(
        Math.sin(it.angle) * it.radius,
        it.height + Math.sin(t * 0.8 + it.seed) * 0.6 - (1 - local) * 6,
        Math.cos(it.angle) * it.radius,
      )
      it.obj.rotation.set(Math.sin(t * 0.4 + it.seed) * 0.25, it.angle + t * it.spin, Math.cos(t * 0.5 + it.seed) * 0.15)
      it.obj.scale.setScalar(2.2 * local)
    })
  })

  return (
    <group ref={group}>
      {items.map((it, i) => (
        <primitive key={i} object={it.obj} />
      ))}
    </group>
  )
}

import assetsStatus from '../../generated/assets-status.json'

if (assetsStatus.scroll) {
  useGLTF.preload(MODELS.scroll.url)
}
