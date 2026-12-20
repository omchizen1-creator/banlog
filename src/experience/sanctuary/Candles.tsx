'use client'

import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  AdditiveBlending,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedMesh,
  Object3D,
  PointLight,
  ShaderMaterial,
} from 'three'
import { PALETTE, STAIRS, hash } from '../scene.config'

type CandleSpec = { x: number; y: number; z: number; h: number; r: number; phase: number }

/**
 * Generates 38 ritual candles lining the corridor stone ledges and the
 * ascending stair curbs (mirroring Suho's 36+ flickering sanctuary flames).
 */
function buildCandles(): CandleSpec[] {
  const out: CandleSpec[] = []
  let seed = 401

  // Corridor side clusters (24 candles lining the walkway inward of the pillars)
  for (let z = 30; z >= 10; z -= 3.6) {
    for (const side of [-1, 1]) {
      for (let c = 0; c < 2; c++) {
        seed++
        const h = 0.34 + hash(seed) * 0.56
        const r = 0.065 + hash(seed + 7) * 0.032
        const x = side * (3.55 + (hash(seed + 13) - 0.5) * 0.65)
        const cz = z + (c === 0 ? -0.35 : 0.35) + (hash(seed + 19) - 0.5) * 0.25
        out.push({ x, y: 0.0, z: cz, h, r, phase: hash(seed + 29) * Math.PI * 2 })
      }
    }
  }

  // Ascending stair curb candles (14 candles, 7 per side)
  for (let s = 1; s < STAIRS.steps; s += 1.4) {
    const idx = Math.floor(s)
    const zCenter = STAIRS.zStart - (idx + 0.5) * STAIRS.depth
    const curbTop = (idx + 1) * STAIRS.rise + 0.42
    for (const side of [-1, 1]) {
      seed++
      const h = 0.25 + hash(seed) * 0.42
      out.push({
        x: side * (STAIRS.halfWidth + 0.55) + (hash(seed + 5) - 0.5) * 0.25,
        y: curbTop,
        z: zCenter + (hash(seed + 11) - 0.5) * 0.2,
        h,
        r: 0.055 + hash(seed + 17) * 0.025,
        phase: hash(seed + 23) * Math.PI * 2,
      })
    }
  }

  return out
}

const FLAME_VERT = /* glsl */ `
  attribute float aPhase;
  uniform float uTime;
  varying vec2 vUv;
  varying float vPhase;

  void main() {
    vUv = uv;
    vPhase = aPhase;

    // World center of this flame instance
    vec4 worldCenter = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);

    // Subtle organic flame sway toward the tip (vUv.y == 1)
    float sway = sin(uTime * 6.5 + aPhase * 3.1) * 0.028 * uv.y
               + cos(uTime * 11.3 + aPhase * 5.7) * 0.012 * uv.y;
    float stretch = 1.0 + sin(uTime * 8.2 + aPhase * 2.3) * 0.12;

    // Camera-facing billboard in view space
    vec4 mvPos = viewMatrix * worldCenter;
    mvPos.x += position.x + sway;
    mvPos.y += position.y * stretch;

    gl_Position = projectionMatrix * mvPos;
  }
`

const FLAME_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying float vPhase;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    // Teardrop silhouette
    float taper = mix(1.0, 0.18, smoothstep(-0.6, 1.0, p.y));
    float d = length(vec2(p.x / max(taper, 0.08), (p.y + 0.15) * 0.92));

    float outer = smoothstep(0.95, 0.12, d);
    float core = smoothstep(0.42, 0.0, length(vec2(p.x * 1.4, (p.y + 0.32) * 1.15)));

    float flicker = 0.86 + 0.14 * sin(uTime * 13.0 + vPhase * 7.0);
    vec3 col = mix(vec3(1.0, 0.38, 0.06), vec3(1.0, 0.82, 0.35), outer);
    col = mix(col, vec3(1.0, 0.98, 0.9), core);

    // Push > 1.0 so HDR Bloom gives every candle a warm atmospheric halo
    vec3 hdr = col * (2.4 * outer + 1.8 * core) * flicker;
    float alpha = outer * smoothstep(-1.0, -0.55, p.y);
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(hdr, alpha);
  }
`

const LIGHT_SPOTS: [number, number, number][] = [
  [-4.4, 1.5, 26],
  [4.4, 1.5, 20],
  [-4.4, 1.5, 13],
  [4.1, 2.4, 6],
  [-4.1, 3.6, 0.5],
]

/**
 * 38 instanced sanctuary candles + additive billboard flame shader +
 * 5 flickering warm point lights that cast dancing firelight on the stone.
 */
export function Candles() {
  const candles = useMemo(() => buildCandles(), [])
  const waxRef = useRef<InstancedMesh>(null)
  const flameRef = useRef<InstancedMesh>(null)
  const flameMat = useRef<ShaderMaterial>(null)
  const lightRefs = useRef<(PointLight | null)[]>([])

  const flameUniforms = useMemo(() => ({ uTime: { value: 0 } }), [])

  useLayoutEffect(() => {
    const wax = waxRef.current
    const flame = flameRef.current
    if (!wax || !flame) return

    const dummy = new Object3D()
    const phases = new Float32Array(candles.length)

    candles.forEach((c, i) => {
      dummy.position.set(c.x, c.y + c.h * 0.5, c.z)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.set(c.r, c.h, c.r)
      dummy.updateMatrix()
      wax.setMatrixAt(i, dummy.matrix)

      dummy.position.set(c.x, c.y + c.h + 0.14, c.z)
      dummy.scale.set(1, 1, 1)
      dummy.updateMatrix()
      flame.setMatrixAt(i, dummy.matrix)
      phases[i] = c.phase
    })

    wax.instanceMatrix.needsUpdate = true
    flame.instanceMatrix.needsUpdate = true
    flame.geometry.setAttribute('aPhase', new InstancedBufferAttribute(phases, 1))
  }, [candles])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (flameMat.current) flameMat.current.uniforms.uTime.value = t

    lightRefs.current.forEach((light, i) => {
      if (!light) return
      const n = Math.sin(t * 7.3 + i * 2.1) * 0.5 + Math.sin(t * 13.7 + i * 4.3) * 0.35
      light.intensity = 7.5 + n * 2.2
    })
  })

  return (
    <group name="sanctuary-candles">
      {/* Instanced wax cylinders */}
      <instancedMesh ref={waxRef} args={[undefined, undefined, candles.length]} castShadow>
        <cylinderGeometry args={[0.9, 1.05, 1, 10]} />
        <meshStandardMaterial
          color="#d8cbb8"
          emissive="#ff7a22"
          emissiveIntensity={0.28}
          roughness={0.75}
        />
      </instancedMesh>

      {/* Instanced additive billboard flames */}
      <instancedMesh ref={flameRef} args={[undefined, undefined, candles.length]} frustumCulled={false}>
        <planeGeometry args={[0.19, 0.34]} />
        <shaderMaterial
          ref={flameMat}
          vertexShader={FLAME_VERT}
          fragmentShader={FLAME_FRAG}
          uniforms={flameUniforms}
          transparent
          blending={AdditiveBlending}
          depthWrite={false}
          side={DoubleSide}
          toneMapped={false}
        />
      </instancedMesh>

      {/* Warm flickering candle point lights */}
      {LIGHT_SPOTS.map((pos, i) => (
        <pointLight
          key={i}
          ref={(el) => {
            lightRefs.current[i] = el
          }}
          position={pos}
          color={PALETTE.candle}
          intensity={7.5}
          distance={14}
          decay={2}
        />
      ))}
    </group>
  )
}
