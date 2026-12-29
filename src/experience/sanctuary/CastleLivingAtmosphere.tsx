'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, Color, Group, MathUtils, Mesh, ShaderMaterial } from 'three'
import { hash, uvToWorld } from '../scene.config'
import { usePreferencesStore } from '../../store/usePreferencesStore'
import {
  CASTLE_EVENT_DEFS,
  EnvironmentalEventScheduler,
  type ActiveEnvironmentalEvent,
} from '../../lib/living-world/eventScheduler'
import { sampleEnvironmentalWind } from '../../lib/living-world/windModel'

const QUAD_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

/**
 * Articulated Curved-Wing Soaring Bird Silhouette Shader:
 * Replaces primitive rectangular strips with a genuine curved raptor/raven silhouette
 * featuring feathered wingtips, tapered tail, realistic flap-and-glide cadence, and atmospheric haze.
 */
const BIRD_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  uniform float uGlide;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float ax = abs(p.x);

    // Smooth curved gull/raven wing arch oscillating organically (flapping interleaved with soaring glide)
    float flap = sin(uTime * 4.6 + uPhase) * (1.0 - uGlide * 0.82);
    float arch = -0.18 * ax * ax + 0.36 * ax * flap + 0.14 * sin(ax * 3.14159);
    float wingThickness = mix(0.11, 0.025, smoothstep(0.0, 0.95, ax));

    float wingDist = abs(p.y - arch);
    float wingMask = smoothstep(wingThickness, wingThickness * 0.35, wingDist) * smoothstep(0.98, 0.78, ax);

    // Sleek central body + tapered tail
    float body = smoothstep(0.14, 0.04, length(vec2(p.x * 1.4, (p.y + 0.03) * 0.85)));
    float alpha = clamp(max(wingMask, body) * uOpacity, 0.0, 0.92);
    if (alpha < 0.02) discard;

    gl_FragColor = vec4(uColor, alpha);
  }
`

/**
 * Soft Radial Brazier Smoke Wisp Shader (zero hard circles or rectangles).
 */
const SMOKE_FRAG = /* glsl */ `
  uniform float uOpacity;
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r2 = dot(p, p);
    float soft = exp(-r2 * 3.4) * smoothstep(1.0, 0.25, sqrt(r2));
    gl_FragColor = vec4(uColor, clamp(soft * uOpacity, 0.0, 0.22));
  }
`

/**
 * Organic Seasonal Particle Shader:
 * Renders soft cherry-blossom petals (spring=0), warm fireflies (summer=1),
 * tapered autumn leaves (autumn=2), and soft crystalline snowflakes (winter=3) — ZERO square pixels!
 */
const SEASON_PARTICLE_VERT = /* glsl */ `
  attribute float aPhase;
  attribute float aScale;
  uniform float uTime;
  uniform float uWind;
  uniform float uMode; // 0=spring, 1=summer, 2=autumn, 3=winter
  varying float vPhase;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    float fallSpeed = uMode == 1.0 ? -0.14 : (uMode == 3.0 ? 0.42 : 0.32);
    pos.y = mod(pos.y - uTime * fallSpeed + aPhase * 8.0 + 6.0, 11.5) - 4.2;
    pos.x += sin(uTime * 0.85 + aPhase * 6.28) * 0.65 + uWind * 1.1;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    float dist = max(-mvPos.z, 1.5);
    gl_PointSize = clamp((aScale * 135.0) / dist, 3.0, 14.0);

    vPhase = aPhase + uTime * 0.9;
    vAlpha = smoothstep(20.0, 4.0, dist) * (0.65 + 0.35 * sin(uTime * 2.2 + aPhase * 9.0));
  }
`

const SEASON_PARTICLE_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uMode;
  uniform float uOpacity;
  varying float vPhase;
  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float s = sin(vPhase);
    float co = cos(vPhase);
    vec2 p = vec2(c.x * co - c.y * s, c.x * s + c.y * co);

    float shape = 0.0;
    if (uMode < 0.5) {
      // Spring blossom petal (soft oval notched petal)
      float d = length(vec2(p.x * 1.65, p.y * 1.05));
      shape = smoothstep(0.46, 0.12, d);
    } else if (uMode < 1.5) {
      // Summer warm firefly (soft radial glow)
      float r = length(c);
      shape = exp(-r * r * 14.0);
    } else if (uMode < 2.5) {
      // Autumn leaf (elongated tapered organic leaf silhouette)
      float d = length(vec2(p.x * 2.1, p.y * 1.05 + abs(p.x) * 0.25));
      shape = smoothstep(0.45, 0.12, d);
    } else {
      // Winter snowflake (soft feathery radial crystal)
      float r = length(c);
      float star = 0.85 + 0.15 * cos(atan(p.y, p.x) * 6.0);
      shape = smoothstep(0.46 * star, 0.06, r);
    }

    if (shape < 0.02) discard;
    gl_FragColor = vec4(uColor, clamp(shape * vAlpha * uOpacity, 0.0, 0.85));
  }
`

const RIPPLE_FRAG = /* glsl */ `
  uniform float uProgress;
  varying vec2 vUv;
  void main() {
    float r = length((vUv - 0.5) * 2.0);
    float ring1 = exp(-pow((r - uProgress * 0.85) * 14.0, 2.0));
    float ring2 = exp(-pow((r - max(0.0, uProgress - 0.22) * 0.85) * 16.0, 2.0)) * 0.55;
    float fade = (1.0 - uProgress) * smoothstep(0.0, 0.15, uProgress);
    float a = clamp((ring1 + ring2) * fade * 0.34, 0.0, 0.36);
    if (a < 0.01) discard;
    gl_FragColor = vec4(0.68, 0.84, 0.96, a);
  }
`

/**
 * Professional World-Anchored Living Atmosphere for Section 01 (Stage 1.6):
 * - ZERO detached geometric window planes (eliminates Section 8 black/blue artifact permanently)
 * - ZERO primitive strip/sphere birds (replaced with curved feathered GLSL silhouettes)
 * - ZERO square particle pixels (replaced with organic petal/leaf/firefly/snowflake shader)
 * - Shared environmental wind model driving smoke, seasonal particles, and distant birds coherently
 */
export function CastleLivingAtmosphere() {
  const companionMode = usePreferencesStore((s) => s.companionMode)
  const solar = usePreferencesStore((s) => s.solar)
  const seasonal = usePreferencesStore((s) => s.seasonal)

  const [activeEvents, setActiveEvents] = useState<ActiveEnvironmentalEvent[]>([])
  const smokeGroupRef = useRef<Group>(null)
  const birdRefs = useRef<(Mesh | null)[]>([])
  const birdMats = useRef<(ShaderMaterial | null)[]>([])
  const rippleMatRef = useRef<ShaderMaterial>(null)
  const shootingStarRef = useRef<Mesh>(null)
  const seasonMatRef = useRef<ShaderMaterial>(null)

  useEffect(() => {
    const scheduler = new EnvironmentalEventScheduler(CASTLE_EVENT_DEFS)
    scheduler.setBudget(companionMode)
    const unsub = scheduler.subscribe(setActiveEvents)
    scheduler.start()
    return () => {
      unsub()
      scheduler.stop()
    }
  }, [companionMode])

  const hasEvent = (type: ActiveEnvironmentalEvent['type']) =>
    activeEvents.some((e) => e.type === type)

  const anchors = useMemo(
    () => ({
      leftBrazierTop: uvToWorld(0.13, 0.54, 1.8),
      rightBrazierTop: uvToWorld(0.93, 0.53, 1.8),
      wetStepRipple: uvToWorld(0.47, 0.84, 1.85),
    }),
    [],
  )

  const smokeSeeds = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        side: i % 2 === 0 ? 'left' : 'right',
        offset: hash(i * 11.3) * 4.5,
        driftX: (hash(i * 5.7) - 0.5) * 0.3,
        speed: 0.24 + hash(i * 3.1) * 0.18,
      })),
    [],
  )

  const birdSpecs = useMemo(
    () => [
      { phase: 0.4, speed: 0.19, yBase: 3.9, z: -1.4, scale: 0.52, dir: 1 },
      { phase: 2.7, speed: 0.15, yBase: 4.5, z: -2.2, scale: 0.38, dir: 1 },
      { phase: 4.9, speed: 0.22, yBase: 3.4, z: -1.8, scale: 0.44, dir: -1 },
    ],
    [],
  )

  const birdUniforms = useMemo(
    () =>
      birdSpecs.map((b) => ({
        uTime: { value: 0 },
        uPhase: { value: b.phase },
        uGlide: { value: 0.3 },
        uColor: { value: new Color('#162032') },
        uOpacity: { value: 0.72 },
      })),
    [birdSpecs],
  )

  const smokeUniforms = useMemo(
    () => ({
      uOpacity: { value: 0.14 },
      uColor: { value: new Color('#cbd5e1') },
    }),
    [],
  )

  const rippleUniforms = useMemo(() => ({ uProgress: { value: 0 } }), [])

  const seasonParticleGeo = useMemo(() => {
    const count = 64
    const pos = new Float32Array(count * 3)
    const phase = new Float32Array(count)
    const scale = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (hash(i * 13.1) - 0.5) * 20
      pos[i * 3 + 1] = (hash(i * 17.7) - 0.15) * 11
      pos[i * 3 + 2] = 1.6 + hash(i * 23.3) * 6.2
      phase[i] = hash(i * 29.1) * Math.PI * 2
      scale[i] = 0.65 + hash(i * 7.9) * 0.7
    }
    return { pos, phase, scale }
  }, [])

  const seasonUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uWind: { value: 0 },
      uMode: { value: 0 },
      uColor: { value: new Color('#fbcfe8') },
      uOpacity: { value: 0.75 },
    }),
    [],
  )

  const rippleAgeRef = useRef(1)

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const dt = Math.min(delta, 0.05)
    const reduced = companionMode === 'reduced'
    const speedMul = reduced ? 0.35 : 1.0
    const wind = sampleEnvironmentalWind(t)

    // 1. Rising brazier smoke wisps responding to shared wind
    if (smokeGroupRef.current) {
      smokeGroupRef.current.children.forEach((child, idx) => {
        const seed = smokeSeeds[idx]
        if (!seed) return
        const cycle = (t * seed.speed * speedMul + seed.offset) % 1
        const base = seed.side === 'left' ? anchors.leftBrazierTop : anchors.rightBrazierTop
        child.position.set(
          base[0] + seed.driftX * cycle + wind.forceX * cycle * 0.65 + Math.sin(t * 1.1 + idx) * 0.1,
          base[1] + cycle * 2.25,
          base[2] + 0.05,
        )
        const s = 0.38 + cycle * 1.05
        child.scale.set(s, s * 1.2, 1)
      })
    }

    // 2. Articulated curved-wing soaring birds in the upper spires (natural flap/glide + banking)
    const birdVis = MathUtils.clamp(solar.birdActivity, 0.18, 0.9)
    birdSpecs.forEach((spec, idx) => {
      const mesh = birdRefs.current[idx]
      const mat = birdMats.current[idx]
      if (!mesh || !mat) return
      const orbit = t * spec.speed * speedMul + spec.phase
      const x = Math.sin(orbit) * 7.8 * spec.dir
      const y = spec.yBase + Math.sin(orbit * 1.7) * 0.55
      const z = spec.z + Math.cos(orbit) * 1.4
      mesh.position.set(x, y, z)
      // Gentle banking into turns
      mesh.rotation.z = Math.cos(orbit) * 0.14 * spec.dir
      mat.uniforms.uTime.value = t * speedMul
      // Alternate between natural gliding and soft wingbeats
      mat.uniforms.uGlide.value = 0.5 + 0.5 * Math.sin(t * 0.45 + spec.phase * 2.0)
      mat.uniforms.uOpacity.value = birdVis * (0.65 - idx * 0.1)
    })

    // 3. Localized rainwater droplet ripple on wet foreground stone steps
    if (rippleMatRef.current) {
      if (hasEvent('castle-raindrop-ripple') && rippleAgeRef.current >= 1) {
        rippleAgeRef.current = 0
      }
      if (rippleAgeRef.current < 1) {
        rippleAgeRef.current = Math.min(1, rippleAgeRef.current + dt * 0.52)
      }
      rippleMatRef.current.uniforms.uProgress.value = rippleAgeRef.current
    }

    // 4. Occasional distant shooting star strictly at night
    if (shootingStarRef.current) {
      const showStar = hasEvent('castle-shooting-star') && solar.starVisibility > 0.35 && !reduced
      shootingStarRef.current.visible = showStar
      if (showStar) {
        const starCycle = (t * 0.72) % 1
        shootingStarRef.current.position.set(-6.2 + starCycle * 6.8, 5.2 - starCycle * 1.65, -1.4)
      }
    }

    // 5. Organic shaped seasonal particles (petals / fireflies / leaves / snow) driven by shared wind
    if (seasonMatRef.current) {
      const u = seasonMatRef.current.uniforms
      u.uTime.value = t * speedMul
      u.uWind.value = wind.forceX
      const modeMap = { spring: 0, summer: 1, autumn: 2, winter: 3 } as const
      u.uMode.value = modeMap[seasonal.season]
      ;(u.uColor.value as Color).set(seasonal.particleColor)
      u.uOpacity.value =
        seasonal.season === 'summer' ? 0.35 + solar.nightWeight * 0.5 : 0.78
    }
  })

  if (companionMode === 'off') return null

  return (
    <group name="castle-living-atmosphere">
      {/* 1. Soft feathered rising brazier smoke */}
      <group ref={smokeGroupRef}>
        {smokeSeeds.map((_, idx) => (
          <mesh key={idx}>
            <planeGeometry args={[0.9, 0.9]} />
            <shaderMaterial
              vertexShader={QUAD_VERT}
              fragmentShader={SMOKE_FRAG}
              uniforms={smokeUniforms}
              transparent
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      {/* 2. Articulated curved-wing soaring birds across the distant gothic spires */}
      {birdSpecs.map((spec, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            birdRefs.current[idx] = el
          }}
          scale={spec.scale}
        >
          <planeGeometry args={[1.4, 0.65]} />
          <shaderMaterial
            ref={(el) => {
              birdMats.current[idx] = el
            }}
            vertexShader={QUAD_VERT}
            fragmentShader={BIRD_FRAG}
            uniforms={birdUniforms[idx]}
            transparent
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* 3. Localized rainwater droplet ripple on wet foreground stone steps */}
      <mesh position={anchors.wetStepRipple} rotation={[-Math.PI / 2.35, 0, 0]}>
        <planeGeometry args={[0.85, 0.85]} />
        <shaderMaterial
          ref={rippleMatRef}
          vertexShader={QUAD_VERT}
          fragmentShader={RIPPLE_FRAG}
          uniforms={rippleUniforms}
          transparent
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* 4. Rare distant shooting star strictly at night */}
      <mesh ref={shootingStarRef} position={[-4, 4.8, -1.4]} rotation={[0, 0, -0.28]} visible={false}>
        <planeGeometry args={[1.45, 0.035]} />
        <meshBasicMaterial color="#dbeafe" transparent opacity={0.72} blending={AdditiveBlending} depthWrite={false} />
      </mesh>

      {/* 5. Organic shaped seasonal particles (petals, fireflies, leaves, snowflakes — ZERO square pixels) */}
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[seasonParticleGeo.pos, 3]} />
          <bufferAttribute attach="attributes-aPhase" args={[seasonParticleGeo.phase, 1]} />
          <bufferAttribute attach="attributes-aScale" args={[seasonParticleGeo.scale, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={seasonMatRef}
          vertexShader={SEASON_PARTICLE_VERT}
          fragmentShader={SEASON_PARTICLE_FRAG}
          uniforms={seasonUniforms}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </points>
    </group>
  )
}
