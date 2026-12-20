'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  AdditiveBlending,
  CanvasTexture,
  DoubleSide,
  Group,
  MathUtils,
  MeshStandardMaterial,
  PointLight,
  ShaderMaterial,
  SRGBColorSpace,
} from 'three'
import { DOOR, GATE_ANIMATION_WINDOW, PALETTE } from '../scene.config'
import { useScrollStore } from '../../scroll/store'
import { usePbr } from './textures'

/**
 * Generates an intricate procedural CanvasTexture for the glowing Owl Sanctuary
 * emblem split across the left or right door leaf.
 */
function createOwlSealTexture(side: 'left' | 'right'): CanvasTexture | null {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 1024
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  ctx.clearRect(0, 0, 512, 1024)
  ctx.save()
  // Align seam to the inner edge of each leaf
  const seamX = side === 'left' ? 512 : 0
  ctx.translate(seamX, 512)

  // Outer sacred concentric rings
  const strokeGlow = (color: string, width: number, blur: number) => {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.shadowColor = color
    ctx.shadowBlur = blur
  }

  strokeGlow('#2dffb0', 6, 22)
  ctx.beginPath()
  ctx.arc(0, 0, 290, 0, Math.PI * 2)
  ctx.stroke()

  strokeGlow('#2dffb0', 2.5, 14)
  ctx.beginPath()
  ctx.arc(0, 0, 255, 0, Math.PI * 2)
  ctx.stroke()

  // Geometric runic ticks around the outer ring
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2
    const r1 = i % 3 === 0 ? 255 : 270
    const r2 = 290
    ctx.beginPath()
    ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1)
    ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2)
    ctx.stroke()
  }

  // Stylized geometric Owl silhouette & wings
  strokeGlow('#6bffd0', 5, 18)
  ctx.beginPath()
  // Crown / ear tufts
  ctx.moveTo(0, -185)
  ctx.lineTo(-95, -210)
  ctx.lineTo(-140, -125)
  ctx.lineTo(-155, 25)
  ctx.lineTo(-95, 165)
  ctx.lineTo(0, 220)
  ctx.lineTo(95, 165)
  ctx.lineTo(155, 25)
  ctx.lineTo(140, -125)
  ctx.lineTo(95, -210)
  ctx.closePath()
  ctx.stroke()

  // Wing feather chevrons
  strokeGlow('#2dffb0', 3, 12)
  for (let i = 0; i < 4; i++) {
    const y = -20 + i * 42
    const w = 138 - i * 16
    ctx.beginPath()
    ctx.moveTo(-w, y)
    ctx.lineTo(-32, y + 28)
    ctx.moveTo(w, y)
    ctx.lineTo(32, y + 28)
    ctx.stroke()
  }

  // Piercing amber-gold Owl eyes
  strokeGlow('#ffb35c', 6, 26)
  for (const ex of [-58, 58]) {
    ctx.beginPath()
    ctx.arc(ex, -72, 34, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = '#ffd28a'
    ctx.beginPath()
    ctx.arc(ex, -72, 11, 0, Math.PI * 2)
    ctx.fill()
  }

  // Diamond beak right on the door seam
  strokeGlow('#ffb35c', 4, 16)
  ctx.beginPath()
  ctx.moveTo(0, -48)
  ctx.lineTo(-16, -12)
  ctx.lineTo(0, 26)
  ctx.lineTo(16, -12)
  ctx.closePath()
  ctx.stroke()

  // Vertical seam rune line
  strokeGlow('#9effdf', 4, 20)
  ctx.beginPath()
  ctx.moveTo(0, -390)
  ctx.lineTo(0, 390)
  ctx.stroke()

  ctx.restore()

  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

const VOLUMETRIC_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const VOLUMETRIC_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uOpen;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    // vUv.y = 1 near door, 0 far down the corridor
    float along = pow(vUv.y, 1.65);
    // Soft horizontal falloff from center
    float across = exp(-pow((vUv.x - 0.5) * 3.1, 2.0));
    float mist = 0.68 + 0.32 * noise(vec2(vUv.x * 5.0 + uTime * 0.08, vUv.y * 4.0 - uTime * 0.14));
    float intensity = along * across * mist * (0.28 + uOpen * 0.85);
    vec3 col = mix(vec3(0.18, 1.0, 0.69), vec3(1.0, 0.88, 0.68), smoothstep(0.25, 0.9, vUv.y));
    gl_FragColor = vec4(col * (1.2 + uOpen * 1.4), intensity);
  }
`

/**
 * Massive double wooden sanctuary door with iron reinforcement bands,
 * glowing split Owl emblem, HDR sanctuary radiance behind it, and volumetric
 * light shafts bleeding through the center seam.
 */
export function OwlDoor() {
  const woodTex = usePbr('door_wood', 1.2, 2.4)
  const ironTex = usePbr('iron', 2, 0.6)

  const leftSeal = useMemo(() => createOwlSealTexture('left'), [])
  const rightSeal = useMemo(() => createOwlSealTexture('right'), [])

  const leftLeaf = useRef<Group>(null)
  const rightLeaf = useRef<Group>(null)
  const leftSealMat = useRef<MeshStandardMaterial>(null)
  const rightSealMat = useRef<MeshStandardMaterial>(null)
  const shaftMat = useRef<ShaderMaterial>(null)
  const portalLight = useRef<PointLight>(null)

  const shaftUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpen: { value: 0 },
    }),
    [],
  )

  const leafW = DOOR.width * 0.5
  const leafH = DOOR.height
  const bandYs = [-3.9, -1.6, 1.6, 3.9]

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const p = useScrollStore.getState().progress
    const [a, b] = GATE_ANIMATION_WINDOW
    const rawOpen = MathUtils.clamp((p - a) / (b - a), 0, 1)
    // Heavy monumental door easing (slow creak start, sweeping open)
    const open = rawOpen * rawOpen * (3 - 2 * rawOpen)

    const maxAngle = 1.48 // ~85 degrees inward
    if (leftLeaf.current) leftLeaf.current.rotation.y = open * maxAngle
    if (rightLeaf.current) rightLeaf.current.rotation.y = -open * maxAngle

    // Seal glows brighter as the visitor approaches the door
    const proximity = MathUtils.smoothstep(p, 0.05, 0.58)
    const pulse = 1 + Math.sin(t * 2.4) * 0.14
    const sealEmissive = (1.6 + proximity * 2.8) * pulse * (1 - open * 0.35)
    if (leftSealMat.current) leftSealMat.current.emissiveIntensity = sealEmissive
    if (rightSealMat.current) rightSealMat.current.emissiveIntensity = sealEmissive

    if (shaftMat.current) {
      shaftMat.current.uniforms.uTime.value = t
      shaftMat.current.uniforms.uOpen.value = open
    }

    if (portalLight.current) {
      portalLight.current.intensity = 18 + open * 135 + Math.sin(t * 3.1) * 2
    }
  })

  return (
    <group position={[0, DOOR.baseY, DOOR.z]} name="owl-door">
      {/* Left door leaf (hinge at x = -leafW) */}
      <group ref={leftLeaf} position={[-leafW, leafH * 0.5, 0]}>
        <mesh position={[leafW * 0.5 - 0.02, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[leafW - 0.04, leafH, 0.42]} />
          <meshStandardMaterial {...woodTex} color="#4a3c32" roughness={0.82} metalness={0.08} />
        </mesh>
        {/* Iron horizontal reinforcement bands */}
        {bandYs.map((by, i) => (
          <mesh key={i} position={[leafW * 0.5, by, 0.23]} castShadow>
            <boxGeometry args={[leafW - 0.08, 0.26, 0.06]} />
            <meshStandardMaterial {...ironTex} color="#3a3d42" roughness={0.48} metalness={0.85} />
          </mesh>
        ))}
        {/* Iron ring handle */}
        <mesh position={[leafW - 0.55, -0.45, 0.32]}>
          <torusGeometry args={[0.24, 0.045, 12, 24]} />
          <meshStandardMaterial {...ironTex} color="#52565e" roughness={0.4} metalness={0.9} />
        </mesh>
        {/* Left half of glowing Owl Seal */}
        {leftSeal && (
          <mesh position={[leafW * 0.5, 0.4, 0.235]}>
            <planeGeometry args={[leafW * 0.92, leafW * 1.84]} />
            <meshStandardMaterial
              ref={leftSealMat}
              map={leftSeal}
              emissiveMap={leftSeal}
              emissive={PALETTE.emerald}
              emissiveIntensity={2.2}
              transparent
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        )}
      </group>

      {/* Right door leaf (hinge at x = +leafW) */}
      <group ref={rightLeaf} position={[leafW, leafH * 0.5, 0]}>
        <mesh position={[-leafW * 0.5 + 0.02, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[leafW - 0.04, leafH, 0.42]} />
          <meshStandardMaterial {...woodTex} color="#4a3c32" roughness={0.82} metalness={0.08} />
        </mesh>
        {bandYs.map((by, i) => (
          <mesh key={i} position={[-leafW * 0.5, by, 0.23]} castShadow>
            <boxGeometry args={[leafW - 0.08, 0.26, 0.06]} />
            <meshStandardMaterial {...ironTex} color="#3a3d42" roughness={0.48} metalness={0.85} />
          </mesh>
        ))}
        <mesh position={[-(leafW - 0.55), -0.45, 0.32]}>
          <torusGeometry args={[0.24, 0.045, 12, 24]} />
          <meshStandardMaterial {...ironTex} color="#52565e" roughness={0.4} metalness={0.9} />
        </mesh>
        {rightSeal && (
          <mesh position={[-leafW * 0.5, 0.4, 0.235]}>
            <planeGeometry args={[leafW * 0.92, leafW * 1.84]} />
            <meshStandardMaterial
              ref={rightSealMat}
              map={rightSeal}
              emissiveMap={rightSeal}
              emissive={PALETTE.emerald}
              emissiveIntensity={2.2}
              transparent
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        )}
      </group>

      {/* Thin HDR crack glow right down the center seam (always leaking light) */}
      <mesh position={[0, leafH * 0.5, 0.22]}>
        <planeGeometry args={[0.09, leafH - 0.2]} />
        <meshBasicMaterial color={[2.2, 3.6, 2.8]} toneMapped={false} />
      </mesh>

      {/* Blinding HDR sanctuary radiance behind the door */}
      <mesh position={[0, leafH * 0.5, -2.4]}>
        <planeGeometry args={[DOOR.width + 5, leafH + 4]} />
        <meshBasicMaterial color={[2.8, 3.2, 2.6]} toneMapped={false} />
      </mesh>

      {/* Secondary emerald aura halo behind the doorway */}
      <mesh position={[0, leafH * 0.5, -1.6]}>
        <planeGeometry args={[DOOR.width + 2, leafH + 1.5]} />
        <meshBasicMaterial
          color={[0.6, 2.6, 1.8]}
          transparent
          opacity={0.42}
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Volumetric light shaft spilling out through the seam into the dark corridor */}
      <mesh position={[0, leafH * 0.44, 6.2]} rotation={[-Math.PI / 2 + 0.16, 0, 0]}>
        <planeGeometry args={[5.8, 14]} />
        <shaderMaterial
          ref={shaftMat}
          vertexShader={VOLUMETRIC_VERT}
          fragmentShader={VOLUMETRIC_FRAG}
          uniforms={shaftUniforms}
          transparent
          blending={AdditiveBlending}
          depthWrite={false}
          side={DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {/* Real sanctuary spill light that floods the stairs as the door opens */}
      <pointLight
        ref={portalLight}
        position={[0, leafH * 0.46, 0.8]}
        color={PALETTE.holy}
        intensity={22}
        distance={36}
        decay={1.8}
      />
    </group>
  )
}
