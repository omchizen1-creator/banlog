'use client'

import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { InstancedMesh, Object3D } from 'three'
import { CORRIDOR, hash } from '../scene.config'
import { usePbr } from './textures'

type Strand = { x: number; z: number; links: number; topY: number; phase: number }

const STRANDS: Strand[] = [
  { x: -3.2, z: 26.5, links: 12, topY: CORRIDOR.ceiling, phase: 0.4 },
  { x: 3.1, z: 22.0, links: 11, topY: CORRIDOR.ceiling, phase: 1.7 },
  { x: -2.8, z: 16.5, links: 13, topY: CORRIDOR.ceiling, phase: 2.8 },
  { x: 3.4, z: 12.0, links: 12, topY: CORRIDOR.ceiling, phase: 3.9 },
  { x: -3.6, z: 5.5, links: 11, topY: CORRIDOR.ceiling, phase: 5.1 },
  { x: 3.5, z: 2.0, links: 12, topY: CORRIDOR.ceiling, phase: 0.9 },
  { x: -2.6, z: -1.8, links: 10, topY: CORRIDOR.ceiling, phase: 2.2 },
  { x: 2.7, z: -1.6, links: 10, topY: CORRIDOR.ceiling, phase: 4.4 },
]

const LINK_STEP = 0.42

/**
 * 91 instanced heavy iron chain links hanging from the vaulted ceiling,
 * swaying subtly in the corridor draft (Suho sanctuary signature).
 */
export function Chains() {
  const ironTex = usePbr('iron', 1, 1)
  const meshRef = useRef<InstancedMesh>(null)
  const dummy = useMemo(() => new Object3D(), [])

  const links = useMemo(() => {
    const out: { strand: Strand; idx: number; jitter: number }[] = []
    let seed = 701
    for (const s of STRANDS) {
      for (let i = 0; i < s.links; i++) {
        seed++
        out.push({ strand: s, idx: i, jitter: (hash(seed) - 0.5) * 0.08 })
      }
    }
    return out
  }, [])

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    links.forEach(({ strand, idx, jitter }, i) => {
      const y = strand.topY - idx * LINK_STEP
      dummy.position.set(strand.x, y, strand.z)
      dummy.rotation.set(0, idx % 2 === 0 ? 0 : Math.PI / 2, jitter)
      dummy.scale.set(0.85, 1.35, 0.85)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  }, [links, dummy])

  useFrame((state) => {
    const mesh = meshRef.current
    if (!mesh) return
    const t = state.clock.elapsedTime

    links.forEach(({ strand, idx, jitter }, i) => {
      const depth = idx * LINK_STEP
      const sway = Math.sin(t * 0.65 + strand.phase) * 0.032 * (idx / strand.links)
      const x = strand.x + Math.sin(sway) * depth
      const y = strand.topY - Math.cos(sway) * depth
      dummy.position.set(x, y, strand.z)
      dummy.rotation.set(0, idx % 2 === 0 ? 0 : Math.PI / 2, sway + jitter)
      dummy.scale.set(0.85, 1.35, 0.85)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, links.length]} castShadow frustumCulled={false}>
      <torusGeometry args={[0.18, 0.045, 8, 16]} />
      <meshStandardMaterial {...ironTex} color="#484d57" roughness={0.52} metalness={0.86} />
    </instancedMesh>
  )
}
