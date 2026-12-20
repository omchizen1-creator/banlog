'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, BufferAttribute, BufferGeometry, ShaderMaterial } from 'three'
import { hash } from '../scene.config'

const COUNT = 1900

const VERT = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  attribute float aKind;
  uniform float uTime;
  varying float vKind;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    // Slow upward drift & eerie corridor air currents
    float drift = mod(pos.y + uTime * (0.14 + aKind * 0.22) + aPhase * 3.0, 12.5);
    pos.y = drift + 0.3;
    pos.x += sin(uTime * 0.45 + aPhase * 6.28) * 0.35;
    pos.z += cos(uTime * 0.38 + aPhase * 4.71) * 0.28;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float dist = max(-mvPos.z, 1.0);
    gl_PointSize = clamp((aScale * 145.0) / dist, 1.2, 12.0);

    vKind = aKind;
    float fadeY = smoothstep(0.3, 1.8, pos.y) * smoothstep(12.6, 9.5, pos.y);
    float twinkle = 0.65 + 0.35 * sin(uTime * 2.6 + aPhase * 12.0);
    vAlpha = fadeY * twinkle * smoothstep(42.0, 5.0, dist);
  }
`

const FRAG = /* glsl */ `
  varying float vKind;
  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r = length(c);
    if (r > 0.5) discard;
    float soft = pow(1.0 - r * 2.0, 2.2);

    // Mix between cool dust motes, warm candle embers, and emerald sanctuary sparks
    vec3 dust = vec3(0.75, 0.84, 0.92);
    vec3 ember = vec3(1.8, 0.95, 0.35);
    vec3 emerald = vec3(0.35, 2.2, 1.45);

    vec3 col = vKind < 0.6
      ? dust
      : (vKind < 0.85 ? ember : emerald);

    gl_FragColor = vec4(col, soft * vAlpha * (vKind < 0.6 ? 0.38 : 0.85));
  }
`

/**
 * 1,900 atmospheric dust motes, candle embers, and emerald sanctuary sparks
 * drifting through the corridor and staircase.
 */
export function DustEmbers() {
  const matRef = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), [])

  const geometry = useMemo(() => {
    const geo = new BufferGeometry()
    const positions = new Float32Array(COUNT * 3)
    const scales = new Float32Array(COUNT)
    const phases = new Float32Array(COUNT)
    const kinds = new Float32Array(COUNT)

    for (let i = 0; i < COUNT; i++) {
      const s = i * 7 + 901
      positions[i * 3] = (hash(s) - 0.5) * 11.5
      positions[i * 3 + 1] = hash(s + 1) * 12.0
      positions[i * 3 + 2] = -6.0 + hash(s + 2) * 40.0
      scales[i] = 0.25 + hash(s + 3) * 0.85
      phases[i] = hash(s + 4)
      kinds[i] = hash(s + 5)
    }

    geo.setAttribute('position', new BufferAttribute(positions, 3))
    geo.setAttribute('aScale', new BufferAttribute(scales, 1))
    geo.setAttribute('aPhase', new BufferAttribute(phases, 1))
    geo.setAttribute('aKind', new BufferAttribute(kinds, 1))
    return geo
  }, [])

  useFrame((state) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = state.clock.elapsedTime
  })

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={matRef}
        vertexShader={VERT}
        fragmentShader={FRAG}
        uniforms={uniforms}
        transparent
        blending={AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </points>
  )
}
