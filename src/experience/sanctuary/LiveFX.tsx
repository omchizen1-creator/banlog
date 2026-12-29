'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, BufferAttribute, BufferGeometry, MathUtils, ShaderMaterial } from 'three'
import { DOOR_WORLD, GATE_ANIMATION_WINDOW, hash, uvToWorld } from '../scene.config'
import { useScrollStore } from '../../scroll/store'
import { usePreferencesStore } from '../../store/usePreferencesStore'
import { sampleEnvironmentalWind } from '../../lib/living-world/windModel'

const FIRE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

/**
 * Multi-Scale 3-Octave fBm Turbulent Flame Shader:
 * - Natural wind bending from shared wind model
 * - Desynchronized per-brazier turbulence
 * - Realistic luminous core-to-tip color gradient + subtle rising sparks
 * - Solar-responsive intensity (restrained in bright daylight, rich at sunset/night)
 */
const FIRE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  uniform float uWind;
  uniform float uIntensity;
  varying vec2 vUv;

  float hash2(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash2(i), hash2(i + vec2(1.0, 0.0)), f.x),
      mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.52;
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p = p * 2.08 + vec2(1.7, 3.1);
      a *= 0.48;
    }
    return v;
  }

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float windBend = (uWind * 0.28 + sin(uTime * 4.7 + uSeed + vUv.y * 5.0) * 0.11) * pow(vUv.y, 1.35);
    p.x -= windBend;

    float turb = fbm(vec2(p.x * 3.2 + uSeed * 3.0, vUv.y * 4.8 - uTime * 3.6));
    float taper = mix(0.76, 0.06, pow(vUv.y, 0.85));
    float d = length(vec2(p.x / max(taper, 0.05), (vUv.y - 0.30) * 1.15));
    float flame = smoothstep(0.92, 0.14, d - turb * 0.38)
                * smoothstep(0.0, 0.16, vUv.y)
                * smoothstep(1.0, 0.52, vUv.y);

    // Emerald-alchemical outer flame with luminous pale gold-white hot core
    vec3 outerCol = vec3(0.05, 0.82, 0.48);
    vec3 midCol = vec3(0.32, 0.98, 0.72);
    vec3 coreCol = vec3(0.94, 1.0, 0.92);
    vec3 col = mix(outerCol, midCol, smoothstep(0.2, 0.65, flame));
    col = mix(col, coreCol, smoothstep(0.65, 0.95, flame));

    float alpha = clamp(flame * (0.48 + 0.46 * uIntensity), 0.0, 0.88);
    gl_FragColor = vec4(clamp(col * (0.85 + 0.55 * uIntensity), 0.0, 1.25), alpha);
  }
`

const HALO_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  uniform float uIntensity;
  uniform vec3 uColor;
  varying vec2 vUv;

  void main() {
    float r = length(vUv - 0.5) * 2.0;
    float glow = exp(-r * r * 4.8);
    float flicker = 0.86
      + 0.11 * sin(uTime * 6.4 + uSeed * 3.1)
      + 0.06 * sin(uTime * 13.9 + uSeed * 7.3)
      + 0.03 * cos(uTime * 21.1 + uSeed);
    float alpha = clamp(glow * 0.48 * flicker * uIntensity, 0.0, 0.62);
    gl_FragColor = vec4(clamp(uColor * (0.95 + 0.32 * uIntensity) * flicker, 0.0, 1.2), alpha);
  }
`

const SEAM_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  varying vec2 vUv;

  void main() {
    float dx = abs(vUv.x - 0.5) * 2.0;
    float beam = exp(-dx * dx * 38.0);
    float halo = exp(-dx * dx * 5.5) * 0.38;
    float pulse = 0.88 + 0.12 * sin(uTime * 3.4 - vUv.y * 7.5);
    float fadeY = smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
    vec3 col = mix(vec3(0.14, 0.96, 0.66), vec3(0.88, 1.0, 0.96), beam);
    vec3 outCol = clamp(col * (0.95 + beam * 0.45) * pulse, 0.0, 1.32);
    float alpha = clamp((beam * 0.88 + halo) * fadeY * uIntensity, 0.0, 0.9);
    gl_FragColor = vec4(outCol, alpha);
  }
`

/**
 * Multi-Layer Radial-Feathered Atmospheric Mist Shader:
 * Uses wide elliptical vignette so zero rectangular edges ever appear.
 */
const MIST_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uDir;
  uniform float uWind;
  uniform float uDensity;
  uniform vec3 uMistColor;
  varying vec2 vUv;

  float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash2(i), hash2(i + vec2(1.0, 0.0)), f.x),
      mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float radial = exp(-dot(p * vec2(1.15, 1.35), p * vec2(1.15, 1.35)) * 1.9);
    float drift = uTime * (0.06 * uDir + uWind * 0.035);
    float n1 = noise(vec2(vUv.x * 3.1 + drift, vUv.y * 2.4 - uTime * 0.025));
    float n2 = noise(vec2(vUv.x * 6.2 - drift * 0.7, vUv.y * 4.8 + uTime * 0.015));
    float alpha = clamp((n1 * 0.65 + n2 * 0.35) * radial * 0.24 * uDensity, 0.0, 0.28);
    gl_FragColor = vec4(uMistColor, alpha);
  }
`

const PARTICLE_VERT = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  attribute float aKind;
  uniform float uTime;
  uniform float uWind;
  varying float vKind;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y = mod(pos.y + uTime * (0.14 + aKind * 0.20) + aPhase * 4.0 + 6.0, 13.0) - 6.0;
    pos.x += sin(uTime * 0.52 + aPhase * 6.28) * 0.34 + uWind * 0.45;
    pos.z += cos(uTime * 0.38 + aPhase * 4.71) * 0.22;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float dist = max(-mvPos.z, 1.0);
    gl_PointSize = clamp((aScale * 72.0) / dist, 1.2, 7.5);

    vKind = aKind;
    float twinkle = 0.58 + 0.42 * sin(uTime * 2.6 + aPhase * 12.0);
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
    float soft = pow(1.0 - r * 2.0, 2.4);

    vec3 dust = vec3(0.74, 0.84, 0.94);
    vec3 gold = vec3(1.18, 0.78, 0.34);
    vec3 emerald = vec3(0.24, 1.18, 0.84);

    vec3 col = vKind < 0.58 ? dust : (vKind < 0.82 ? gold : emerald);
    gl_FragColor = vec4(col, soft * vAlpha * (vKind < 0.58 ? 0.28 : 0.62));
  }
`

const LANTERNS: { pos: [number, number, number]; size: number; seed: number }[] = [
  { pos: uvToWorld(0.312, 0.478, 0.85), size: 1.95, seed: 1.1 }, // Left statue lantern
  { pos: uvToWorld(0.766, 0.455, 0.85), size: 1.95, seed: 2.7 }, // Right statue lantern
  { pos: uvToWorld(0.317, 0.27, 0.25), size: 1.45, seed: 4.3 },  // Left upper sconce
  { pos: uvToWorld(0.825, 0.172, 0.25), size: 1.45, seed: 5.9 }, // Right upper sconce
  { pos: uvToWorld(0.424, 0.515, 0.35), size: 1.35, seed: 7.2 }, // Left stair lantern
  { pos: uvToWorld(0.708, 0.498, 0.35), size: 1.35, seed: 8.6 }, // Right stair lantern
]

const BRAZIERS: { pos: [number, number, number]; seed: number }[] = [
  { pos: uvToWorld(0.13, 0.552, 1.75), seed: 1.5 },
  { pos: uvToWorld(0.93, 0.538, 1.75), seed: 4.9 },
]

// Practical particle budget for Intel Iris Xe (Surface Laptop 4) and mobile
const PARTICLE_COUNT = 850

export function LiveFX() {
  const solar = usePreferencesStore((s) => s.solar)
  const companionMode = usePreferencesStore((s) => s.companionMode)

  const fireMats = useRef<(ShaderMaterial | null)[]>([])
  const haloMats = useRef<(ShaderMaterial | null)[]>([])
  const mistMats = useRef<(ShaderMaterial | null)[]>([])
  const seamMat = useRef<ShaderMaterial>(null)
  const particleMat = useRef<ShaderMaterial>(null)

  const fireUniforms = useMemo(
    () =>
      BRAZIERS.map((b) => ({
        uTime: { value: 0 },
        uSeed: { value: b.seed },
        uWind: { value: 0 },
        uIntensity: { value: 0.7 },
      })),
    [],
  )
  const haloUniforms = useMemo(
    () =>
      LANTERNS.map((l) => ({
        uTime: { value: 0 },
        uSeed: { value: l.seed },
        uIntensity: { value: 0.65 },
        uColor: { value: [1.0, 0.68, 0.28] },
      })),
    [],
  )
  const seamUniforms = useMemo(() => ({ uTime: { value: 0 }, uIntensity: { value: 1 } }), [])
  const mistUniforms = useMemo(
    () => [
      { uTime: { value: 0 }, uDir: { value: 1.0 }, uWind: { value: 0 }, uDensity: { value: 0.8 }, uMistColor: { value: [0.46, 0.68, 0.82] } },
      { uTime: { value: 0 }, uDir: { value: -0.75 }, uWind: { value: 0 }, uDensity: { value: 0.7 }, uMistColor: { value: [0.44, 0.64, 0.78] } },
      { uTime: { value: 0 }, uDir: { value: 0.55 }, uWind: { value: 0 }, uDensity: { value: 0.85 }, uMistColor: { value: [0.42, 0.66, 0.80] } },
    ],
    [],
  )
  const particleUniforms = useMemo(() => ({ uTime: { value: 0 }, uWind: { value: 0 } }), [])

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
      scale[i] = 0.28 + hash(s + 3) * 0.72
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
    const t = companionMode === 'off' ? 0 : state.clock.elapsedTime
    const p = useScrollStore.getState().progress
    const wind = sampleEnvironmentalWind(t)

    fireMats.current.forEach((m) => {
      if (!m) return
      m.uniforms.uTime.value = t
      m.uniforms.uWind.value = wind.forceX
      m.uniforms.uIntensity.value = solar.torchIntensity
    })
    haloMats.current.forEach((m) => {
      if (!m) return
      m.uniforms.uTime.value = t
      m.uniforms.uIntensity.value = solar.torchIntensity
    })
    mistMats.current.forEach((m) => {
      if (!m) return
      m.uniforms.uTime.value = t
      m.uniforms.uWind.value = wind.forceX
      m.uniforms.uDensity.value = Math.max(0.35, solar.fogDensity * 1.45)
      const col = m.uniforms.uMistColor.value as number[]
      if (solar.twilightWeight > 0.35) {
        col[0] = 0.74; col[1] = 0.56; col[2] = 0.44
      } else if (solar.dayWeight > 0.55) {
        col[0] = 0.72; col[1] = 0.80; col[2] = 0.88
      } else {
        col[0] = 0.40; col[1] = 0.62; col[2] = 0.78
      }
    })
    if (particleMat.current) {
      particleMat.current.uniforms.uTime.value = t
      particleMat.current.uniforms.uWind.value = wind.forceX
    }

    if (seamMat.current) {
      seamMat.current.uniforms.uTime.value = t
      const [a, b] = GATE_ANIMATION_WINDOW
      const open = MathUtils.clamp((p - a) / (b - a), 0, 1)
      const intensity =
        (0.7 + MathUtils.smoothstep(p, 0.1, 0.55) * 0.65) * (1 - MathUtils.smoothstep(open, 0.05, 0.4))
      seamMat.current.uniforms.uIntensity.value = intensity
    }
  })

  return (
    <group name="sanctuary-live-fx">
      {/* Multi-scale wind-responsive brazier flames */}
      {BRAZIERS.map((b, i) => (
        <mesh key={i} position={b.pos}>
          <planeGeometry args={[1.65, 2.1]} />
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

      {/* Desynchronized solar-responsive amber lantern halos */}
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

      {/* Pulsing emerald seam beam down the Owl Door center */}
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

      {/* 3-depth-layer radial-feathered atmospheric mist (zero rectangular edges) */}
      <mesh position={uvToWorld(0.14, 0.42, 0.4)}>
        <planeGeometry args={[9.5, 6.2]} />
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
      <mesh position={uvToWorld(0.88, 0.34, 0.4)}>
        <planeGeometry args={[8.5, 5.5]} />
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
      <mesh position={[1.4, -3.7, 2.2]}>
        <planeGeometry args={[19, 4.6]} />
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

      {/* 850 atmospheric dust motes, warm lantern sparks & emerald embers */}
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
