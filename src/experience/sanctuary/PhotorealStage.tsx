'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import {
  AdditiveBlending,
  DoubleSide,
  Group,
  MathUtils,
  ShaderMaterial,
  SRGBColorSpace,
} from 'three'
import { DOOR_WORLD, GATE_ANIMATION_WINDOW, STAGE } from '../scene.config'
import { useScrollStore } from '../../scroll/store'

const GODRAY_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const GODRAY_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uOpen;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv - 0.5;
    float radial = exp(-dot(p * vec2(2.4, 1.8), p * vec2(2.4, 1.8)) * 3.8);
    float rays = 0.78 + 0.22 * sin(atan(p.y, p.x) * 10.0 + uTime * 0.7);
    float alpha = radial * rays * uOpen * 0.34;
    vec3 col = mix(vec3(0.16, 1.0, 0.68), vec3(0.85, 1.0, 0.92), radial);
    gl_FragColor = vec4(clamp(col * 1.25, 0.0, 1.45), alpha);
  }
`

const ASSETS = {
  exterior: '/assets/sanctuary/exterior.webp',
  depth: '/assets/sanctuary/depth.png',
  doorLeft: '/assets/sanctuary/door_left.webp',
  doorRight: '/assets/sanctuary/door_right.webp',
  interior: '/assets/sanctuary/interior.webp',
} as const

Object.values(ASSETS).forEach((url) => useTexture.preload(url))

/**
 * Photorealistic 3D Depth-Displaced Owl Sanctuary Stage:
 * - High-density 160x90 displaced exterior mesh (wet steps, braziers, hooded statues,
 *   gothic castle & moon with true 3D perspective parallax)
 * - Exact pixel-locked hinged left & right sculpted golden Owl Door leaves that split
 *   and swing inward in 3D as the user reaches the top of the stairs
 * - Photorealistic gothic Owl Sanctuary Cathedral Interior revealed behind the open door
 */
export function PhotorealStage() {
  const [extTex, depthTex, leftDoorTex, rightDoorTex, interiorTex] = useTexture(
    [ASSETS.exterior, ASSETS.depth, ASSETS.doorLeft, ASSETS.doorRight, ASSETS.interior],
    (textures) => {
      const list = Array.isArray(textures) ? textures : [textures]
      list.forEach((t, idx) => {
        if (idx !== 1) t.colorSpace = SRGBColorSpace // depth map stays linear
        t.anisotropy = 8
      })
    },
  )

  const leftLeafRef = useRef<Group>(null)
  const rightLeafRef = useRef<Group>(null)
  const godrayMatRef = useRef<ShaderMaterial>(null)
  const godrayUniforms = useMemo(() => ({ uTime: { value: 0 }, uOpen: { value: 0 } }), [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const p = useScrollStore.getState().progress
    const [a, b] = GATE_ANIMATION_WINDOW
    const raw = MathUtils.clamp((p - a) / (b - a), 0, 1)
    // Heavy monumental stone-and-bronze door easing
    const open = raw * raw * (3 - 2 * raw)

    const maxAngle = 1.42 // ~81 degrees inward into the sanctuary
    if (leftLeafRef.current) leftLeafRef.current.rotation.y = open * maxAngle
    if (rightLeafRef.current) rightLeafRef.current.rotation.y = -open * maxAngle

    if (godrayMatRef.current) {
      godrayMatRef.current.uniforms.uTime.value = t
      // Peaks while opening, softens gently once inside the cathedral hall
      const burst = Math.sin(Math.min(1, open) * Math.PI) * 0.85 + open * 0.25
      godrayMatRef.current.uniforms.uOpen.value = burst
    }
  })

  return (
    <group name="photoreal-owl-sanctuary">
      {/* 1. Photorealistic Gothic Sanctuary Interior Hall sitting behind the doorway */}
      <mesh position={[DOOR_WORLD.seamX, DOOR_WORLD.centerY - 0.15, -5.8]}>
        <planeGeometry args={[15.4, 8.66]} />
        <meshBasicMaterial map={interiorTex} toneMapped={false} />
      </mesh>

      {/* 2. Volumetric Emerald God-Ray Burst pouring from BEHIND the opening Owl Door */}
      <mesh position={[DOOR_WORLD.seamX, DOOR_WORLD.centerY, -2.4]}>
        <planeGeometry args={[8.5, 8.5]} />
        <shaderMaterial
          ref={godrayMatRef}
          vertexShader={GODRAY_VERT}
          fragmentShader={GODRAY_FRAG}
          uniforms={godrayUniforms}
          transparent
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* 3. Sculpted Golden Owl Door — Left Leaf (hinged at exact left stone jamb) */}
      <group ref={leftLeafRef} position={[DOOR_WORLD.leftX, DOOR_WORLD.centerY, -0.02]}>
        <mesh position={[DOOR_WORLD.leafW * 0.5, 0, 0]}>
          <planeGeometry args={[DOOR_WORLD.leafW, DOOR_WORLD.height]} />
          <meshBasicMaterial
            map={leftDoorTex}
            transparent
            alphaTest={0.05}
            side={DoubleSide}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* 4. Sculpted Golden Owl Door — Right Leaf (hinged at exact right stone jamb) */}
      <group ref={rightLeafRef} position={[DOOR_WORLD.rightX, DOOR_WORLD.centerY, -0.02]}>
        <mesh position={[-DOOR_WORLD.leafW * 0.5, 0, 0]}>
          <planeGeometry args={[DOOR_WORLD.leafW, DOOR_WORLD.height]} />
          <meshBasicMaterial
            map={rightDoorTex}
            transparent
            alphaTest={0.05}
            side={DoubleSide}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* 5. Main 3D Depth-Displaced Gothic Castle Exterior (transparent gothic archway cutout) */}
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[STAGE.width, STAGE.height, 160, 90]} />
        <meshStandardMaterial
          map={extTex}
          emissiveMap={extTex}
          emissive="#ffffff"
          emissiveIntensity={0.86}
          roughness={1}
          metalness={0}
          displacementMap={depthTex}
          displacementScale={STAGE.depthScale}
          displacementBias={STAGE.depthBias}
          transparent
          alphaTest={0.12}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}
