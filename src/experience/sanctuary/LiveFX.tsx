'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, BufferAttribute, BufferGeometry, MathUtils, ShaderMaterial } from 'three'
import { DOOR_WORLD, GATE_ANIMATION_WINDOW, hash, uvToWorld } from '../scene.config'
import { useScrollStore } from '../../scroll/store'

const FIRE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const FIRE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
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
    vec2 p = vUv * 2.0 - 1.0;
    float sway = sin(uTime * 5.2 + uSeed + vUv.y * 4.5) * 0.16 * vUv.y;
    p.x += sway;

    float n = noise(vec2(p.x * 3.5 + uSeed, vUv.y * 5.0 - uTime * 3.8));
    float taper = mix(0.85, 0.08, vUv.y);
    float d = length(vec2(p.x / max(taper, 0.06), (vUv.y - 0.35) * 1.1));
    float flame = smoothstep(0.95, 0.15, d - n * 0.32) * smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.55, vUv.y);

    vec3 col = mix(vec3(0.06, 0.92, 0.52), vec3(0.75, 1.0, 0.92), smoothstep(0.35, 0.85, flame));
    gl_FragColor = vec4(col * 1.75, flame * 0.88);
  }
`

const HALO_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  uniform vec3 uColor;
  varying vec2 vUv;

  void main() {
    float r = length(vUv - 0.5) * 2.0;
    float glow = exp(-r * r * 4.5);
    float flicker = 0.84 + 0.16 * sin(uTime * 7.5 + uSeed) + 0.08 * sin(uTime * 15.3 + uSeed * 2.1);
    gl_FragColor = vec4(uColor * 1.35 * flicker, glow * 0.58 * flicker);
  }
`

const SEAM_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  varying vec2 vUv;

  void main() {
    float dx = abs(vUv.x - 0.5) * 2.0;
    float beam = exp(-dx * dx * 38.0);
    float halo = exp(-dx * dx * 5.5) * 0.42;
    float pulse = 0.86 + 0.14 * sin(uTime * 3.6 - vUv.y * 8.0);
    float fadeY = smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
    vec3 col = mix(vec3(0.14, 1.0, 0.68), vec3(0.88, 1.0, 0.96), beam);
    vec3 outCol = clamp(col * (1.05 + beam * 0.65) * pulse, 0.0, 1.65);
    float alpha = clamp((beam * 0.9 + halo) * fadeY * uIntensity, 0.0, 0.92);
    gl_FragColor = vec4(outCol, alpha);
  }
`

const MIST_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uDir;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    vec2 uv = vUv;
    float n1 = noise(vec2(uv.x * 3.5 + uTime * 0.09 * uDir, uv.y * 2.5 - uTime * 0.04));
    float n2 = noise(vec2(uv.x * 7.0 - uTime * 0.12 * uDir, uv.y * 5.0));
    float mask = smoothstep(0.0, 0.35, uv.x) * smoothstep(1.0, 0.65, uv.x)
               * smoothstep(0.0, 0.35, uv.y) * smoothstep(1.0, 0.65, uv.y);
    float alpha = (n1 * 0.65 + n2 * 0.35) * mask * 0.22;
    gl_FragColor = vec4(vec3(0.45, 0.72, 0.85), alpha);
  }
`

const PARTICLE_VERT = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  attribute float aKind;
  uniform float uTime;
  varying float vKind;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y = mod(pos.y + uTime * (0.16 + aKind * 0.22) + aPhase * 4.0 + 6.0, 13.0) - 6.0;
    pos.x += sin(uTime * 0.55 + aPhase * 6.28) * 0.38;
    pos.z += cos(uTime * 0.42 + aPhase * 4.71) * 0.25;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float dist = max(-mvPos.z, 1.0);
    gl_PointSize = clamp((aScale * 85.0) / dist, 1.2, 9.0);

    vKind = aKind;
    float twinkle = 0.6 + 0.4 * sin(uTime * 2.8 + aPhase * 12.0);
    vAlpha = twinkle * smoothstep(22.0, 2.5, dist) * smoothstep(0.6, 2.2, dist);
  }
`

const PARTICLE_FRAG = /* glsl */ `
  varying float vKind;
  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r = length(c);
    if (r > 0.5) discard;
    float soft = pow(1.0 - r * 2.0, 2.3);

    vec3 dust = vec3(0.72, 0.84, 0.94);
    vec3 gold = vec3(1.5, 0.88, 0.35);
    vec3 emerald = vec3(0.25, 1.8, 1.15);

    vec3 col = vKind < 0.55 ? dust : (vKind < 0.8 ? gold : emerald);
    gl_FragColor = vec4(col, soft * vAlpha * (vKind < 0.55 ? 0.32 : 0.72));
  }
`

const LANTERNS: { pos: [number, number, number]; size: number; seed: number }[] = [
  { pos: uvToWorld(0.312, 0.478, 0.85), size: 1.9, seed: 1.1 }, // Left statue lantern
  { pos: uvToWorld(0.766, 0.455, 0.85), size: 1.9, seed: 2.7 }, // Right statue lantern
  { pos: uvToWorld(0.317, 0.27, 0.25), size: 1.5, seed: 4.3 }, // Left upper sconce
  { pos: uvToWorld(0.825, 0.172, 0.25), size: 1.5, seed: 5.9 }, // Right upper sconce
  { pos: uvToWorld(0.424, 0.515, 0.35), size: 1.35, seed: 7.2 }, // Left stair lantern
  { pos: uvToWorld(0.708, 0.498, 0.35), size: 1.35, seed: 8.6 }, // Right stair lantern
]

const BRAZIERS: { pos: [number, number, number]; seed: number }[] = [
  { pos: uvToWorld(0.13, 0.552, 1.75), seed: 1.5 },
  { pos: uvToWorld(0.93, 0.538, 1.75), seed: 4.9 },
]

const PARTICLE_COUNT = 1500

/**
 * Live WebGL Shader FX layered precisely onto IMG_0626.JPG's 3D world coordinates:
 * - 2 live flickering emerald magic brazier flames
 * - 6 live flickering warm amber lantern glow halos
 * - Live pulsing emerald energy beam along the Owl Door seam
 * - Drifting waterfall & stair mist shaders
 * - 1,500 3D floating dust, warm lantern sparks, and emerald embers
 */
export function LiveFX() {
  const fireMats = useRef<(ShaderMaterial | null)[]>([])
  const haloMats = useRef<(ShaderMaterial | null)[]>([])
  const mistMats = useRef<(ShaderMaterial | null)[]>([])
  const seamMat = useRef<ShaderMaterial>(null)
  const particleMat = useRef<ShaderMaterial>(null)

  const fireUniforms = useMemo(
    () => BRAZIERS.map((b) => ({ uTime: { value: 0 }, uSeed: { value: b.seed } })),
    [],
  )
  const haloUniforms = useMemo(
    () =>
      LANTERNS.map((l) => ({
        uTime: { value: 0 },
        uSeed: { value: l.seed },
        uColor: { value: [1.0, 0.68, 0.28] },
      })),
    [],
  )
  const seamUniforms = useMemo(() => ({ uTime: { value: 0 }, uIntensity: { value: 1 } }), [])
  const mistUniforms = useMemo(
    () => [
      { uTime: { value: 0 }, uDir: { value: 1.0 } },
      { uTime: { value: 0 }, uDir: { value: -0.8 } },
      { uTime: { value: 0 }, uDir: { value: 0.6 } },
    ],
    [],
  )
  const particleUniforms = useMemo(() => ({ uTime: { value: 0 } }), [])

  const particleGeo = useMemo(() => {
    const geo = new BufferGeometry()
    const pos = new Float32Array(PARTICLE_COUNT * 3)
    const scale = new Float32Array(PARTICLE_COUNT)
    const phase = new Float32Array(PARTICLE_COUNT)
    const kind = new Float32Array(PARTICLE_COUNT)

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const s = i * 7 + 301
      pos[i * 3] = (hash(s) - 0.5) * 20.0
      pos[i * 3 + 1] = (hash(s + 1) - 0.5) * 12.0
      pos[i * 3 + 2] = -5.0 + hash(s + 2) * 18.0
      scale[i] = 0.28 + hash(s + 3) * 0.78
      phase[i] = hash(s + 4)
      kind[i] = hash(s + 5)
    }
    geo.setAttribute('position', new BufferAttribute(pos, 3))
    geo.setAttribute('aScale', new BufferAttribute(scale, 1))
    geo.setAttribute('aPhase', new BufferAttribute(phase, 1))
    geo.setAttribute('aKind', new BufferAttribute(kind, 1))
    return geo
  }, [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const p = useScrollStore.getState().progress

    fireMats.current.forEach((m) => {
      if (m) m.uniforms.uTime.value = t
    })
    haloMats.current.forEach((m) => {
      if (m) m.uniforms.uTime.value = t
    })
    mistMats.current.forEach((m) => {
      if (m) m.uniforms.uTime.value = t
    })
    if (particleMat.current) particleMat.current.uniforms.uTime.value = t

    if (seamMat.current) {
      seamMat.current.uniforms.uTime.value = t
      const [a, b] = GATE_ANIMATION_WINDOW
      const open = MathUtils.clamp((p - a) / (b - a), 0, 1)
      // Seam intensifies as you approach, then dissolves as the door leaves part open
      const intensity = (0.75 + MathUtils.smoothstep(p, 0.1, 0.55) * 0.75) * (1 - MathUtils.smoothstep(open, 0.05, 0.4))
      seamMat.current.uniforms.uIntensity.value = intensity
    }
  })

  return (
    <group name="sanctuary-live-fx">
      {/* Live flickering emerald brazier flames */}
      {BRAZIERS.map((b, i) => (
        <mesh key={i} position={b.pos}>
          <planeGeometry args={[1.6, 2.0]} />
          <shaderMaterial
            ref={(el) => {
              fireMats.current[i] = el
            }}
            vertexShader={FIRE_VERT}
            fragmentShader={FIRE_FRAG}
            uniforms={fireUniforms[i]}
            transparent
            blending={AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Live warm flickering amber lantern halos */}
      {LANTERNS.map((l, i) => (
        <mesh key={i} position={l.pos}>
          <planeGeometry args={[l.size, l.size]} />
          <shaderMaterial
            ref={(el) => {
              haloMats.current[i] = el
            }}
            vertexShader={FIRE_VERT}
            fragmentShader={HALO_FRAG}
            uniforms={haloUniforms[i]}
            transparent
            blending={AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Live pulsing emerald beam down the Owl Door center seam */}
      <mesh position={[DOOR_WORLD.seamX, DOOR_WORLD.centerY - 0.15, 0.08]}>
        <planeGeometry args={[0.9, DOOR_WORLD.height * 0.92]} />
        <shaderMaterial
          ref={seamMat}
          vertexShader={FIRE_VERT}
          fragmentShader={SEAM_FRAG}
          uniforms={seamUniforms}
          transparent
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Drifting blue waterfall & step mist planes */}
      <mesh position={uvToWorld(0.14, 0.42, 0.4)}>
        <planeGeometry args={[8.5, 5.5]} />
        <shaderMaterial
          ref={(el) => {
            mistMats.current[0] = el
          }}
          vertexShader={FIRE_VERT}
          fragmentShader={MIST_FRAG}
          uniforms={mistUniforms[0]}
          transparent
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh position={uvToWorld(0.92, 0.34, 0.4)}>
        <planeGeometry args={[7.5, 5.0]} />
        <shaderMaterial
          ref={(el) => {
            mistMats.current[1] = el
          }}
          vertexShader={FIRE_VERT}
          fragmentShader={MIST_FRAG}
          uniforms={mistUniforms[1]}
          transparent
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[1.4, -3.6, 2.2]}>
        <planeGeometry args={[18, 4.2]} />
        <shaderMaterial
          ref={(el) => {
            mistMats.current[2] = el
          }}
          vertexShader={FIRE_VERT}
          fragmentShader={MIST_FRAG}
          uniforms={mistUniforms[2]}
          transparent
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* 1,500 3D floating dust, gold sparks & emerald embers */}
      <points geometry={particleGeo} frustumCulled={false}>
        <shaderMaterial
          ref={particleMat}
          vertexShader={PARTICLE_VERT}
          fragmentShader={PARTICLE_FRAG}
          uniforms={particleUniforms}
          transparent
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </points>
    </group>
  )
}
