'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { AnimationMixer, Group, MathUtils, Object3D } from 'three'
import { MODELS, TOWER_HEIGHT, TOWER_LIFE_START } from '../scene.config'
import { prepareModel } from '../lib/prepareModel'
import { useScrollStore } from '../../scroll/store'

type Flight = { radius: number; height: number; speed: number; phase: number; bob: number; scale: number }

const FLIGHTS: Flight[] = Array.from({ length: 7 }, (_, i) => ({
  radius: 14 + (i % 3) * 6 + Math.random() * 3,
  height: TOWER_HEIGHT * (0.35 + (i / 7) * 0.6),
  speed: (0.16 + Math.random() * 0.08) * (i % 2 ? 1 : -1),
  phase: (i / 7) * Math.PI * 2,
  bob: 1.2 + Math.random() * 1.5,
  scale: 1.6 + Math.random() * 0.8,
}))

/** Owls glide in banked orbits around the tower; wing clips loop if the model has them. */
export function OwlFlock() {
  const gltf = useGLTF(MODELS.owl.url)
  const owls = useMemo(
    () =>
      FLIGHTS.map(() => {
        const obj = prepareModel(gltf.scene, { envIntensity: 1.1 })
        const mixer = new AnimationMixer(obj)
        gltf.animations.forEach((clip) => mixer.clipAction(clip).setEffectiveTimeScale(0.8 + Math.random() * 0.4).play())
        return { obj, mixer }
      }),
    [gltf],
  )
  const group = useRef<Group>(null)
  const prev = useMemo(() => FLIGHTS.map(() => new Object3D()), [])

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    const p = useScrollStore.getState().progress
    const visible = MathUtils.smoothstep(p, TOWER_LIFE_START - 0.04, TOWER_LIFE_START + 0.06)
    if (group.current) group.current.visible = visible > 0.001

    owls.forEach(({ obj, mixer }, i) => {
      const f = FLIGHTS[i]
      mixer.update(dt)
      const a = f.phase + t * f.speed
      const x = Math.sin(a) * f.radius
      const z = Math.cos(a) * f.radius
      const y = f.height + Math.sin(t * 0.6 + f.phase) * f.bob
      obj.position.set(x, y, z)

      // face along the tangent, bank into the turn
      const ahead = a + Math.sign(f.speed) * 0.05
      prev[i].position.set(Math.sin(ahead) * f.radius, y, Math.cos(ahead) * f.radius)
      obj.lookAt(prev[i].position)
      obj.rotateZ(-Math.sign(f.speed) * 0.35)
      obj.scale.setScalar(f.scale * visible)
    })
  })

  return (
    <group ref={group}>
      {owls.map(({ obj }, i) => (
        <primitive key={i} object={obj} />
      ))}
    </group>
  )
}

import assetsStatus from '../../generated/assets-status.json'

if (assetsStatus.owl) {
  useGLTF.preload(MODELS.owl.url)
}
