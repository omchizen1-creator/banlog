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
import { usePreferencesStore } from '../../store/usePreferencesStore'
import { CastleEagleOwl } from './CastleEagleOwl'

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
    gl_FragColor = vec4(clamp(col * 1.15, 0.0, 1.25), clamp(alpha, 0.0, 0.85));
  }
`

/**
 * Single Unified Displaced Castle Vertex Shader:
 * Replaces 3 stacked 160x90 meshes (86,400 vertices) with 1 single 160x90 displaced mesh,
 * cutting vertex/fragment overhead by 3x and eliminating z-fighting & alpha-sorting artifacts.
 */
const CASTLE_VERT = /* glsl */ `
  uniform sampler2D uDepthTex;
  uniform float uDepthScale;
  uniform float uDepthBias;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    float d = texture2D(uDepthTex, uv).r;
    vec3 displaced = position + normal * (d * uDepthScale + uDepthBias);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`

/**
 * Single Unified Castle Fragment Shader:
 * - Smoothly blends pixel-aligned Night (or Winter Midnight), Twilight, and Active Season Daylight textures
 * - Computes UV-locked warm stone bounce & architectural window warmth directly from actual warm pixels
 *   in the artwork (zero detached geometric light planes, zero HDR/NaN black or blue rectangle artifacts)
 * - Modulates subtle passing cloud shadow cleanly across daylight surfaces
 */
const CASTLE_FRAG = /* glsl */ `
  uniform sampler2D uNightTex;
  uniform sampler2D uTwilightTex;
  uniform sampler2D uDayTex;
  uniform float uTime;
  uniform float uDayWeight;
  uniform float uTwilightWeight;
  uniform float uNightWeight;
  uniform float uWindowGlow;
  uniform float uTorchIntensity;
  uniform float uCloudShadow;
  varying vec2 vUv;

  void main() {
    vec4 nightSample = texture2D(uNightTex, vUv);
    if (nightSample.a < 0.12) discard;

    vec3 nightCol = nightSample.rgb;
    vec3 twilightCol = texture2D(uTwilightTex, vUv).rgb;
    vec3 dayCol = texture2D(uDayTex, vUv).rgb;

    float wSum = max(0.001, uNightWeight + uTwilightWeight + uDayWeight);
    vec3 col = (nightCol * uNightWeight + twilightCol * uTwilightWeight + dayCol * uDayWeight) / wSum;

    // Gentle passing cloud shadow across upper architecture during daylight
    float cloudMask = smoothstep(0.15, 0.85, vUv.y) * uDayWeight * uCloudShadow;
    col *= (1.0 - cloudMask * 0.11);

    // Subtle UV-locked warm window & lantern flicker strictly on existing warm-luminous pixels
    float warmMask = smoothstep(0.18, 0.45, col.r - col.b) * smoothstep(0.32, 0.72, col.r);
    float flicker = 0.92 + 0.08 * sin(uTime * 5.3 + vUv.x * 19.0) + 0.05 * sin(uTime * 11.7 + vUv.y * 13.0);
    col += col * warmMask * (0.14 * uWindowGlow + 0.10 * uTorchIntensity) * flicker;

    // Strict HDR safety clamp so Bloom never overflows or produces NaN/black/blue artifacts
    gl_FragColor = vec4(clamp(col, 0.0, 1.18), nightSample.a);
  }
`

const SEASON_DAY_TEXTURES = {
  spring: '/assets/sanctuary/exterior-spring.webp',
  summer: '/assets/sanctuary/exterior-day.webp',
  autumn: '/assets/sanctuary/exterior-autumn.webp',
  winter: '/assets/sanctuary/exterior-winter.webp',
} as const

/**
 * Photorealistic Living Castle Sanctuary Stage (Stage 1.6):
 * - Prioritized lazy loading: loads ONLY the active season's texture + matching night texture
 *   (including genuine snow-covered `exterior-winter-night.webp` during winter nighttime!)
 * - Single unified 160x90 displaced GLSL shader (3x faster, zero HDR/NaN artifacts)
 * - Mounts the photorealistic Eurasian Eagle-Owl (`CastleEagleOwl`) instead of the paper origami owl
 */
export function PhotorealStage() {
  const solar = usePreferencesStore((s) => s.solar)
  const seasonal = usePreferencesStore((s) => s.seasonal)
  const seasonOverride = usePreferencesStore((s) => s.seasonOverride)

  const activeDayUrl = SEASON_DAY_TEXTURES[seasonal.season]
  const activeNightUrl =
    seasonal.season === 'winter'
      ? '/assets/sanctuary/exterior-winter-night.webp'
      : '/assets/sanctuary/exterior.webp'

  const [nightTex, twilightTex, daySeasonTex, depthTex, leftDoorTex, rightDoorTex, interiorTex] =
    useTexture(
      [
        activeNightUrl,
        '/assets/sanctuary/exterior-twilight.webp',
        activeDayUrl,
        '/assets/sanctuary/depth.png',
        '/assets/sanctuary/door_left.webp',
        '/assets/sanctuary/door_right.webp',
        '/assets/sanctuary/interior.webp',
      ],
      (textures) => {
        const list = Array.isArray(textures) ? textures : [textures]
        list.forEach((t, idx) => {
          if (idx !== 3) t.colorSpace = SRGBColorSpace // depth map stays linear
          t.anisotropy = 8
        })
      },
    )

  const leftLeafRef = useRef<Group>(null)
  const rightLeafRef = useRef<Group>(null)
  const godrayMatRef = useRef<ShaderMaterial>(null)
  const castleMatRef = useRef<ShaderMaterial>(null)

  const godrayUniforms = useMemo(() => ({ uTime: { value: 0 }, uOpen: { value: 0 } }), [])
  const castleUniforms = useMemo(
    () => ({
      uNightTex: { value: nightTex },
      uTwilightTex: { value: twilightTex },
      uDayTex: { value: daySeasonTex },
      uDepthTex: { value: depthTex },
      uDepthScale: { value: STAGE.depthScale },
      uDepthBias: { value: STAGE.depthBias },
      uTime: { value: 0 },
      uDayWeight: { value: 0.5 },
      uTwilightWeight: { value: 0.2 },
      uNightWeight: { value: 0.3 },
      uWindowGlow: { value: 0.4 },
      uTorchIntensity: { value: 0.5 },
      uCloudShadow: { value: 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const dt = Math.min(delta, 0.05)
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

    if (castleMatRef.current) {
      const u = castleMatRef.current.uniforms
      u.uNightTex.value = nightTex
      u.uTwilightTex.value = twilightTex
      u.uDayTex.value = daySeasonTex
      u.uTime.value = t

      // When a seasonal override is explicitly previewed during non-night, showcase seasonal daylight clearly
      const showSeasonProminent = Boolean(seasonOverride) && solar.nightWeight < 0.72
      const targetDay = showSeasonProminent ? Math.max(0.86, solar.dayWeight) : solar.dayWeight
      const targetTwilight = showSeasonProminent ? solar.twilightWeight * 0.24 : solar.twilightWeight
      const targetNight = showSeasonProminent ? Math.max(0.02, 1 - targetDay - targetTwilight) : solar.nightWeight

      u.uDayWeight.value = MathUtils.lerp(u.uDayWeight.value, targetDay, dt * 3.5)
      u.uTwilightWeight.value = MathUtils.lerp(u.uTwilightWeight.value, targetTwilight, dt * 3.5)
      u.uNightWeight.value = MathUtils.lerp(u.uNightWeight.value, targetNight, dt * 3.5)
      u.uWindowGlow.value = solar.windowGlow
      u.uTorchIntensity.value = solar.torchIntensity
      u.uCloudShadow.value = 0.5 + 0.5 * Math.sin(t * 0.14)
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

      {/* 5. Single Unified 3D Depth-Displaced Castle Mesh (Day / Twilight / Night / Winter Night) */}
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[STAGE.width, STAGE.height, 160, 90]} />
        <shaderMaterial
          ref={castleMatRef}
          vertexShader={CASTLE_VERT}
          fragmentShader={CASTLE_FRAG}
          uniforms={castleUniforms}
          transparent
          toneMapped={false}
        />
      </mesh>

      {/* 6. Photorealistic Eurasian Eagle-Owl perched naturally on the inner gothic stone balustrade */}
      <CastleEagleOwl />
    </group>
  )
}
