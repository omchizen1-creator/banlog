'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, ShaderMaterial } from 'three'
import { COLORS } from '../scene.config'

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aSeed;
  varying float vSeed;
  varying float vFade;
  void main() {
    vec3 p = position;
    float rise = mod(uTime * (0.35 + aSeed * 0.9) + aSeed * 97.0, 80.0);
    p.y += rise;
    p.x += sin(uTime * 0.45 + aSeed * 21.0) * 2.2;
    p.z += cos(uTime * 0.38 + aSeed * 13.0) * 2.2;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (1.6 + aSeed * 3.2) * uPixelRatio * (260.0 / -mv.z);
    vSeed = aSeed;
    vFade = smoothstep(0.0, 8.0, rise) * (1.0 - smoothstep(60.0, 80.0, rise));
  }
`

const fragment = /* glsl */ `
  uniform vec3 uAmber;
  uniform vec3 uEmerald;
  varying float vSeed;
  varying float vFade;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    vec3 col = mix(uAmber, uEmerald, step(0.72, vSeed));
    // > 1.0 so bloom picks the motes up
    gl_FragColor = vec4(col * 3.0, a * vFade * 0.85);
  }
`

/** Drifting embers / magic motes — atmosphere particles, not geometry. */
type V3 = [number, number, number]
const DEFAULT_AREA: V3 = [140, 30, 160]
const DEFAULT_CENTER: V3 = [-15, 0, -40]

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123
  return x - Math.floor(x)
}

export function Embers({ count = 1800, area = DEFAULT_AREA, center = DEFAULT_CENTER }: { count?: number; area?: V3; center?: V3 }) {
  const material = useRef<ShaderMaterial>(null)
  const geometry = useMemo(() => {
    const g = new BufferGeometry()
    const pos = new Float32Array(count * 3)
    const seed = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = center[0] + (hash(i * 4 + 1) - 0.5) * area[0]
      pos[i * 3 + 1] = center[1] + hash(i * 4 + 2) * area[1]
      pos[i * 3 + 2] = center[2] + (hash(i * 4 + 3) - 0.5) * area[2]
      seed[i] = hash(i * 4 + 4)
    }
    g.setAttribute('position', new BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new BufferAttribute(seed, 1))
    return g
  }, [count, area, center])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uAmber: { value: new Color(COLORS.amber) },
      uEmerald: { value: new Color(COLORS.emerald) },
    }),
    [],
  )

  useFrame((state) => {
    if (!material.current) return
    material.current.uniforms.uTime.value = state.clock.elapsedTime
    material.current.uniforms.uPixelRatio.value = state.viewport.dpr
  })

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  )
}
