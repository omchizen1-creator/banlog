'use client'

import { useLayoutEffect, useMemo, useRef } from 'react'
import { InstancedMesh, Object3D } from 'three'
import { CORRIDOR, DOOR, STAIRS, STAIR_END_Z, STAIR_TOP, hash } from '../scene.config'
import { usePbr } from './textures'

type Block = { x: number; y: number; z: number; sx: number; sy: number; sz: number; rx: number; ry: number; rz: number }

/**
 * Generates ~408 weathered, irregular stone blocks forming the 10-step sanctuary
 * staircase, side balustrades, and landing platform leading up to the Owl Door.
 */
function buildStairBlocks(): Block[] {
  const blocks: Block[] = []
  let seed = 101

  // 10 main stair steps: 28 blocks across + 2 side coping stones = ~300 blocks
  for (let s = 0; s < STAIRS.steps; s++) {
    const zCenter = STAIRS.zStart - (s + 0.5) * STAIRS.depth
    const yTop = (s + 1) * STAIRS.rise
    const cols = 16
    const totalW = STAIRS.halfWidth * 2
    const bw = totalW / cols

    // Front riser + tread blocks (2 rows deep per step = 320 blocks total)
    for (let row = 0; row < 2; row++) {
      for (let c = 0; c < cols; c++) {
        seed++
        const x = -STAIRS.halfWidth + (c + 0.5) * bw + (hash(seed) - 0.5) * 0.04
        const z = zCenter + (row === 0 ? 0.28 : -0.28) + (hash(seed + 13) - 0.5) * 0.05
        const sy = yTop + (hash(seed + 29) - 0.5) * 0.045
        const sx = bw * (0.94 + hash(seed + 41) * 0.1)
        const sz = STAIRS.depth * 0.54 * (0.94 + hash(seed + 53) * 0.1)
        blocks.push({
          x,
          y: sy * 0.5,
          z,
          sx,
          sy,
          sz,
          rx: (hash(seed + 67) - 0.5) * 0.025,
          ry: (hash(seed + 71) - 0.5) * 0.04,
          rz: (hash(seed + 83) - 0.5) * 0.025,
        })
      }
    }

    // Flanking stone curb blocks along both edges of the stairs (40 blocks)
    for (const side of [-1, 1]) {
      seed++
      const curbH = yTop + 0.42 + (hash(seed + 7) - 0.5) * 0.08
      blocks.push({
        x: side * (STAIRS.halfWidth + 0.55),
        y: curbH * 0.5,
        z: zCenter,
        sx: 0.95,
        sy: curbH,
        sz: STAIRS.depth * 0.96,
        rx: (hash(seed + 19) - 0.5) * 0.03,
        ry: (hash(seed + 23) - 0.5) * 0.03,
        rz: (hash(seed + 31) - 0.5) * 0.02,
      })
    }
  }

  // Landing platform stone slabs between top of stairs (z = -3) and door (z = -4.6) (48 blocks)
  for (let row = 0; row < 3; row++) {
    for (let c = 0; c < 16; c++) {
      seed++
      const totalW = (STAIRS.halfWidth + 1.2) * 2
      const bw = totalW / 16
      const x = -(STAIRS.halfWidth + 1.2) + (c + 0.5) * bw
      const z = STAIR_END_Z - 0.35 - row * 0.65
      const sy = STAIR_TOP + (hash(seed + 11) - 0.5) * 0.04
      blocks.push({
        x,
        y: sy * 0.5,
        z,
        sx: bw * 0.96,
        sy,
        sz: 0.64,
        rx: (hash(seed + 37) - 0.5) * 0.02,
        ry: (hash(seed + 43) - 0.5) * 0.03,
        rz: (hash(seed + 47) - 0.5) * 0.02,
      })
    }
  }

  return blocks
}

/**
 * Monumental dark stone corridor:
 * - Wet-sheen medieval stone floor
 * - 388 instanced weathered stone stair + landing blocks
 * - Twin colonnades of carved stone pillars with plinths, capitals & overhead ribs
 * - Enclosed dark side walls + vaulted ceiling + massive portal wall framing the Owl Door
 */
export function Corridor() {
  const floorTex = usePbr('stone_floor', 3, 10)
  const stairTex = usePbr('stone_floor', 1, 1)
  const wallTex = usePbr('stone_wall', 4, 3)
  const pillarTex = usePbr('stone_wall', 1.4, 4.5)
  const portalTex = usePbr('stone_wall', 2.4, 3.2)

  const blocks = useMemo(() => buildStairBlocks(), [])
  const stairRef = useRef<InstancedMesh>(null)

  useLayoutEffect(() => {
    const mesh = stairRef.current
    if (!mesh) return
    const dummy = new Object3D()
    blocks.forEach((b, i) => {
      dummy.position.set(b.x, b.y, b.z)
      dummy.rotation.set(b.rx, b.ry, b.rz)
      dummy.scale.set(b.sx, b.sy, b.sz)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  }, [blocks])

  const pillarZs = useMemo(() => {
    const zs: number[] = []
    for (let z = 31; z >= -2; z -= CORRIDOR.pillarEvery) {
      zs.push(z)
    }
    return zs
  }, [])

  const doorHalfW = DOOR.width * 0.5
  const doorTopY = DOOR.baseY + DOOR.height

  return (
    <group name="sanctuary-corridor">
      {/* Main corridor floor */}
      <mesh position={[0, -0.02, 22]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 30]} />
        <meshStandardMaterial
          {...floorTex}
          color="#6e737d"
          roughness={0.78}
          metalness={0.08}
          aoMapIntensity={1.2}
        />
      </mesh>

      {/* Subtle wet reflection runner down the center of the stone floor */}
      <mesh position={[0, 0.004, 21.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4.4, 26]} />
        <meshStandardMaterial
          {...floorTex}
          color="#55606b"
          roughness={0.34}
          metalness={0.18}
          transparent
          opacity={0.55}
        />
      </mesh>

      {/* Instanced irregular stone stair + landing blocks */}
      <instancedMesh ref={stairRef} args={[undefined, undefined, blocks.length]} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          {...stairTex}
          color="#767a84"
          roughness={0.86}
          metalness={0.06}
          aoMapIntensity={1.1}
        />
      </instancedMesh>

      {/* Left & right enclosing sanctuary walls */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 7.2, 7.5, 14]} rotation={[0, side * -Math.PI / 2, 0]} receiveShadow>
            <planeGeometry args={[46, 16]} />
            <meshStandardMaterial {...wallTex} color="#4e525c" roughness={0.92} metalness={0.05} />
          </mesh>
          {/* Low stone ledge along the base of each wall (holds candles) */}
          <mesh position={[side * 5.8, 0.35, 20]} receiveShadow castShadow>
            <boxGeometry args={[1.4, 0.7, 24]} />
            <meshStandardMaterial {...wallTex} color="#5a5e68" roughness={0.88} />
          </mesh>
        </group>
      ))}

      {/* Dark vaulted ceiling */}
      <mesh position={[0, CORRIDOR.ceiling + 1.2, 14]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[15, 46]} />
        <meshStandardMaterial {...wallTex} color="#2c3038" roughness={0.96} />
      </mesh>

      {/* Colonnade pillars + overhead stone transverse ribs */}
      {pillarZs.map((z, idx) => (
        <group key={idx} position={[0, 0, z]}>
          {[-1, 1].map((side) => (
            <group key={side} position={[side * CORRIDOR.pillarX, 0, 0]}>
              {/* Base plinth */}
              <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
                <boxGeometry args={[1.7, 1.1, 1.7]} />
                <meshStandardMaterial {...pillarTex} color="#636873" roughness={0.88} />
              </mesh>
              {/* Main shaft */}
              <mesh position={[0, 6.8, 0]} castShadow receiveShadow>
                <boxGeometry args={[1.25, 11.6, 1.25]} />
                <meshStandardMaterial {...pillarTex} color="#5c616c" roughness={0.86} />
              </mesh>
              {/* Capital */}
              <mesh position={[0, 12.6, 0]} castShadow receiveShadow>
                <boxGeometry args={[1.85, 0.9, 1.85]} />
                <meshStandardMaterial {...pillarTex} color="#636873" roughness={0.88} />
              </mesh>
              {/* Inner chamfered buttress */}
              <mesh position={[-side * 0.7, 11.2, 0]} rotation={[0, 0, side * 0.45]}>
                <boxGeometry args={[0.7, 2.8, 0.9]} />
                <meshStandardMaterial {...pillarTex} color="#4e535d" roughness={0.9} />
              </mesh>
            </group>
          ))}

          {/* Overhead stone rib arch spanning the corridor */}
          <mesh position={[0, CORRIDOR.ceiling + 0.1, 0]}>
            <boxGeometry args={[CORRIDOR.pillarX * 2 + 1.4, 1.15, 1.05]} />
            <meshStandardMaterial {...pillarTex} color="#464b55" roughness={0.92} />
          </mesh>
        </group>
      ))}

      {/* Massive stone portal wall at z = DOOR.z framing the Owl Door (seals light behind) */}
      <group position={[0, 0, DOOR.z]}>
        {/* Left jamb wall */}
        <mesh position={[-(doorHalfW + 3.2), 8, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.4, 18, 1.6]} />
          <meshStandardMaterial {...portalTex} color="#585d68" roughness={0.86} />
        </mesh>
        {/* Right jamb wall */}
        <mesh position={[doorHalfW + 3.2, 8, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.4, 18, 1.6]} />
          <meshStandardMaterial {...portalTex} color="#585d68" roughness={0.86} />
        </mesh>
        {/* Massive stone lintel above the door */}
        <mesh position={[0, doorTopY + 2.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[16, 4.8, 1.8]} />
          <meshStandardMaterial {...portalTex} color="#585d68" roughness={0.86} />
        </mesh>
        {/* Carved inner portal trim flanking the door */}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * (doorHalfW + 0.28), DOOR.baseY + DOOR.height * 0.5, 0.72]} castShadow>
            <boxGeometry args={[0.56, DOOR.height + 0.6, 0.45]} />
            <meshStandardMaterial {...pillarTex} color="#727885" roughness={0.8} />
          </mesh>
        ))}
        {/* Carved stone cornice over the door */}
        <mesh position={[0, doorTopY + 0.35, 0.85]} castShadow>
          <boxGeometry args={[DOOR.width + 1.8, 0.75, 0.75]} />
          <meshStandardMaterial {...pillarTex} color="#767c8a" roughness={0.8} />
        </mesh>
      </group>

      {/* Glowing sanctuary chamber floor beyond the door */}
      <mesh position={[0, STAIR_TOP - 0.02, DOOR.z - 12]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[18, 24]} />
        <meshStandardMaterial color="#d8f7ea" emissive="#2dffb0" emissiveIntensity={0.35} roughness={0.3} />
      </mesh>
    </group>
  )
}
