'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import {
  AdditiveBlending,
  Color,
  DoubleSide,
  Group,
  MathUtils,
  MeshBasicMaterial,
  ShaderMaterial,
  SRGBColorSpace,
} from 'three'
import { DOOR_WORLD, GATE_ANIMATION_WINDOW, STAGE, uvToWorld } from '../scene.config'
import { useScrollStore } from '../../scroll/store'
import { usePreferencesStore } from '../../store/usePreferencesStore'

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
  night: '/assets/sanctuary/exterior.webp',
  day: '/assets/sanctuary/exterior-day.webp',
  twilight: '/assets/sanctuary/exterior-twilight.webp',
  spring: '/assets/sanctuary/exterior-spring.webp',
  autumn: '/assets/sanctuary/exterior-autumn.webp',
  winter: '/assets/sanctuary/exterior-winter.webp',
  depth: '/assets/sanctuary/depth.png',
  doorLeft: '/assets/sanctuary/door_left.webp',
  doorRight: '/assets/sanctuary/door_right.webp',
  interior: '/assets/sanctuary/interior.webp',
  origamiOwl: '/assets/owl/origami-owl.webp',
} as const

Object.values(ASSETS).forEach((url) => useTexture.preload(url))

/**
 * Photorealistic Living Castle Sanctuary Stage:
 * - Preserves the exact approved gothic castle architecture, 160x90 depth displacement,
 *   pixel-locked hinged golden Owl Door leaves, and interior cathedral hall.
 * - Cross-blends genuine pixel-aligned Daylight, Golden-Hour Twilight, Midnight, and
 *   Persian Seasonal (Spring / Summer / Autumn / Winter) artwork variants driven by
 *   real Asia/Tehran solar time & Persian calendar — never fake CSS brightness filters.
 * - Integrates the official isolated cobalt-blue Origami Owl naturally perched on the
 *   left stone statue pedestal with grounded contact shadow and real environmental lighting.
 */
export function PhotorealStage() {
  const [
    nightTex,
    dayTex,
    twilightTex,
    springTex,
    autumnTex,
    winterTex,
    depthTex,
    leftDoorTex,
    rightDoorTex,
    interiorTex,
    origamiOwlTex,
  ] = useTexture(
    [
      ASSETS.night,
      ASSETS.day,
      ASSETS.twilight,
      ASSETS.spring,
      ASSETS.autumn,
      ASSETS.winter,
      ASSETS.depth,
      ASSETS.doorLeft,
      ASSETS.doorRight,
      ASSETS.interior,
      ASSETS.origamiOwl,
    ],
    (textures) => {
      const list = Array.isArray(textures) ? textures : [textures]
      list.forEach((t, idx) => {
        if (idx !== 6) t.colorSpace = SRGBColorSpace // depth map stays linear
        t.anisotropy = 8
      })
    },
  )

  const solar = usePreferencesStore((s) => s.solar)
  const seasonal = usePreferencesStore((s) => s.seasonal)
  const seasonOverride = usePreferencesStore((s) => s.seasonOverride)

  const leftLeafRef = useRef<Group>(null)
  const rightLeafRef = useRef<Group>(null)
  const godrayMatRef = useRef<ShaderMaterial>(null)
  const owlMatRef = useRef<MeshBasicMaterial>(null)
  const godrayUniforms = useMemo(() => ({ uTime: { value: 0 }, uOpen: { value: 0 } }), [])

  // Select the daylight/seasonal exterior layer so each of the 4 seasons has its own genuine artwork
  const activeDaySeasonTex = useMemo(() => {
    if (seasonal.season === 'spring') return springTex
    if (seasonal.season === 'autumn') return autumnTex
    if (seasonal.season === 'winter') return winterTex
    return dayTex // summer clear luminous daylight
  }, [seasonal.season, springTex, autumnTex, winterTex, dayTex])

  // When a seasonal override is explicitly previewed without a night override, showcase seasonal architecture clearly
  const showSeasonalProminent = Boolean(seasonOverride) && solar.nightWeight < 0.72
  const dayOpacity = showSeasonalProminent ? Math.max(0.88, solar.dayWeight) : solar.dayWeight
  const twilightOpacity = showSeasonalProminent ? solar.twilightWeight * 0.25 : solar.twilightWeight

  // Physically anchored perch on the left hooded-statue stone pedestal (world space)
  const owlPerchPos = useMemo(() => uvToWorld(0.282, 0.568, 1.38), [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const p = useScrollStore.getState().progress
    const [a, b] = GATE_ANIMATION_WINDOW
    const raw = MathUtils.clamp((p - a) / (b - a), 0, 1)
    const open = raw * raw * (3 - 2 * raw)

    const maxAngle = 1.42
    if (leftLeafRef.current) leftLeafRef.current.rotation.y = open * maxAngle
    if (rightLeafRef.current) rightLeafRef.current.rotation.y = -open * maxAngle

    if (godrayMatRef.current) {
      godrayMatRef.current.uniforms.uTime.value = t
      const burst = Math.sin(Math.min(1, open) * Math.PI) * 0.85 + open * 0.25
      godrayMatRef.current.uniforms.uOpen.value = burst
    }

    // Match the stationary Origami Owl's ambient color temperature to Tehran solar lighting
    if (owlMatRef.current) {
      const targetColor =
        solar.nightWeight > 0.6
          ? new Color('#7e92ba')
          : solar.twilightWeight > 0.35
            ? new Color('#d9b69a')
            : new Color('#e6eefc')
      owlMatRef.current.color.lerp(targetColor, 0.08)
    }
  })

  return (
    <group name="photoreal-owl-sanctuary">
      {/* 1. Gothic Sanctuary Cathedral Interior behind the doorway */}
      <mesh position={[DOOR_WORLD.seamX, DOOR_WORLD.centerY - 0.15, -5.8]}>
        <planeGeometry args={[15.4, 8.66]} />
        <meshBasicMaterial map={interiorTex} toneMapped={false} />
      </mesh>

      {/* 2. Volumetric Emerald God-Ray Burst pouring from behind the opening Owl Door */}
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

      {/* 3. Sculpted Golden Owl Door — Left Leaf */}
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

      {/* 4. Sculpted Golden Owl Door — Right Leaf */}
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

      {/* 5A. Base Midnight Castle Exterior (3D Depth-Displaced with exact archway cutout) */}
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[STAGE.width, STAGE.height, 160, 90]} />
        <meshStandardMaterial
          map={nightTex}
          emissiveMap={nightTex}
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

      {/* 5B. Pixel-Aligned Golden-Hour Twilight Castle Layer (Sunrise / Sunset) */}
      {twilightOpacity > 0.02 && (
        <mesh position={[0, 0, 0.012]}>
          <planeGeometry args={[STAGE.width, STAGE.height, 160, 90]} />
          <meshStandardMaterial
            map={twilightTex}
            emissiveMap={twilightTex}
            emissive="#ffffff"
            emissiveIntensity={0.92}
            roughness={1}
            metalness={0}
            displacementMap={depthTex}
            displacementScale={STAGE.depthScale}
            displacementBias={STAGE.depthBias}
            transparent
            opacity={twilightOpacity}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}

      {/* 5C. Pixel-Aligned Daylight & Seasonal Castle Layer (Spring / Summer / Autumn / Winter) */}
      {dayOpacity > 0.02 && (
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[STAGE.width, STAGE.height, 160, 90]} />
          <meshStandardMaterial
            map={activeDaySeasonTex}
            emissiveMap={activeDaySeasonTex}
            emissive="#ffffff"
            emissiveIntensity={0.94}
            roughness={1}
            metalness={0}
            displacementMap={depthTex}
            displacementScale={STAGE.depthScale}
            displacementBias={STAGE.depthBias}
            transparent
            opacity={dayOpacity}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}

      {/* 6. Hidden Artistic Signature: Stationary Cobalt-Blue Origami Owl perched on left stone pedestal */}
      <group position={owlPerchPos} rotation={[0, 0.14, 0]} name="castle-hidden-origami-owl">
        {/* Grounded contact shadow resting directly on the weathered stone ledge */}
        <mesh position={[0.02, -0.34, -0.02]} rotation={[-Math.PI / 2.2, 0, 0]}>
          <circleGeometry args={[0.32, 24]} />
          <meshBasicMaterial color="#03060d" transparent opacity={0.58} depthWrite={false} />
        </mesh>
        {/* High-res isolated transparent Origami Owl asset */}
        <mesh>
          <planeGeometry args={[0.72, 0.75]} />
          <meshBasicMaterial
            ref={owlMatRef}
            map={origamiOwlTex}
            color="#a7bcdf"
            transparent
            alphaTest={0.04}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  )
}
