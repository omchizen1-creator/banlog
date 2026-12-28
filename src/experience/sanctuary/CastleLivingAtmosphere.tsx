'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, Color, Group, MathUtils, Mesh, MeshBasicMaterial, Points } from 'three'
import { hash, uvToWorld } from '../scene.config'
import { usePreferencesStore } from '../../store/usePreferencesStore'
import {
  CASTLE_EVENT_DEFS,
  EnvironmentalEventScheduler,
  type ActiveEnvironmentalEvent,
} from '../../lib/living-world/eventScheduler'

/**
 * World-Anchored Living Illustration Micro-Animations for Section 01 (The Castle):
 * Every motion is anchored to a physical surface in the castle artwork and coordinated
 * by the centralized EnvironmentalEventScheduler + Tehran solar & Persian seasonal state:
 * - Rising thin smoke wisps from both foreground stone braziers
 * - Drifting layered atmospheric clouds & moving shadow bands
 * - Small distant flying birds across the upper castle spires
 * - Intermittent perched bird on the right stone railing (lands -> head turn -> wing adjust -> takeoff)
 * - Illuminated gothic castle windows gently toggling at twilight & night
 * - Rainwater droplet ripples shimmering on the wet foreground stone steps
 * - Occasional distant shooting star at night
 * - Seasonal physical particles (Spring petals, Summer fireflies, Autumn leaves, Winter snow)
 */
export function CastleLivingAtmosphere() {
  const companionMode = usePreferencesStore((s) => s.companionMode)
  const solar = usePreferencesStore((s) => s.solar)
  const seasonal = usePreferencesStore((s) => s.seasonal)

  const [activeEvents, setActiveEvents] = useState<ActiveEnvironmentalEvent[]>([])
  const smokeGroupRef = useRef<Group>(null)
  const cloudsGroupRef = useRef<Group>(null)
  const distantBirdsRef = useRef<Group>(null)
  const perchedBirdRef = useRef<Group>(null)
  const birdWingLeftRef = useRef<Mesh>(null)
  const birdWingRightRef = useRef<Mesh>(null)
  const birdHeadRef = useRef<Mesh>(null)
  const windowGlowRef = useRef<MeshBasicMaterial>(null)
  const rippleMeshRef = useRef<Mesh>(null)
  const shootingStarRef = useRef<Mesh>(null)
  const seasonPointsRef = useRef<Points>(null)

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

  // Physically anchored coordinates mapped directly to exterior.webp UV positions
  const anchors = useMemo(
    () => ({
      leftBrazierTop: uvToWorld(0.118, 0.56, 1.95),
      rightBrazierTop: uvToWorld(0.935, 0.56, 1.95),
      rightRailingPerch: uvToWorld(0.79, 0.44, 1.25),
      upperWindow1: uvToWorld(0.24, 0.24, 0.35),
      upperWindow2: uvToWorld(0.76, 0.22, 0.35),
      wetStepRipple: uvToWorld(0.47, 0.84, 1.85),
    }),
    [],
  )

  const smokeSeeds = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        side: i % 2 === 0 ? 'left' : 'right',
        offset: hash(i * 11.3) * 4.5,
        driftX: (hash(i * 5.7) - 0.5) * 0.35,
        speed: 0.28 + hash(i * 3.1) * 0.22,
      })),
    [],
  )

  const seasonParticleData = useMemo(() => {
    const count = 48
    const pos = new Float32Array(count * 3)
    const seeds = Array.from({ length: count }, (_, i) => ({
      x: (hash(i * 13.1) - 0.5) * 20,
      y: (hash(i * 17.7) - 0.2) * 11,
      z: 1.5 + hash(i * 23.3) * 6.5,
      vy: 0.28 + hash(i * 7.9) * 0.45,
      sway: 0.4 + hash(i * 19.3) * 0.9,
      phase: hash(i * 29.1) * Math.PI * 2,
    }))
    seeds.forEach((s, i) => {
      pos[i * 3] = s.x
      pos[i * 3 + 1] = s.y
      pos[i * 3 + 2] = s.z
    })
    return { pos, seeds }
  }, [])

  useFrame((state, dt) => {
    if (companionMode === 'off') return
    const t = state.clock.elapsedTime
    const speedScale = companionMode === 'reduced' ? 0.25 : 1

    // 1. Thin smoke wisps rising gently from both stone braziers
    if (smokeGroupRef.current) {
      smokeGroupRef.current.children.forEach((child, idx) => {
        const seed = smokeSeeds[idx]
        const base = seed.side === 'left' ? anchors.leftBrazierTop : anchors.rightBrazierTop
        const cycle = ((t * seed.speed * speedScale + seed.offset) % 3.6) / 3.6
        child.position.set(
          base[0] + Math.sin(t * 0.9 + idx) * 0.16 + seed.driftX * cycle,
          base[1] + 0.35 + cycle * 2.1,
          base[2] - 0.1,
        )
        const s = 0.28 + cycle * 0.72
        child.scale.setScalar(s)
        const mat = (child as Mesh).material as MeshBasicMaterial
        if (mat) {
          mat.opacity = Math.sin(cycle * Math.PI) * 0.13 * solar.torchIntensity
        }
      })
    }

    // 2. Slow drifting upper clouds
    if (cloudsGroupRef.current) {
      cloudsGroupRef.current.children.forEach((c, idx) => {
        const span = 26
        const speed = (0.14 + idx * 0.05) * speedScale
        const x = ((t * speed + idx * 7.5) % span) - span * 0.5
        c.position.x = x
        const mat = (c as Mesh).material as MeshBasicMaterial
        if (mat) {
          mat.opacity = 0.07 + solar.fogDensity * 0.09
        }
      })
    }

    // 3. Small distant soaring birds near the upper gothic spires
    if (distantBirdsRef.current) {
      const birdVis = solar.birdActivity > 0.15
      distantBirdsRef.current.visible = birdVis
      distantBirdsRef.current.children.forEach((b, idx) => {
        const cycle = ((t * (0.28 + idx * 0.04) * speedScale + idx * 4.2) % 24) - 12
        b.position.set(cycle, 3.9 + Math.sin(t * 0.9 + idx * 1.4) * 0.45 + idx * 0.22, -0.5)
        b.rotation.z = Math.sin(t * 5.8 + idx * 2.1) * 0.28
      })
    }

    // 4. Causal storytelling event: Architectural perched bird on right railing
    if (perchedBirdRef.current) {
      const birdLanded = hasEvent('castle-bird-land')
      const headTurn = hasEvent('castle-bird-head-turn')
      const wingAdjust = hasEvent('castle-bird-wing-adjust')
      const takeoff = hasEvent('castle-bird-takeoff')

      perchedBirdRef.current.visible = birdLanded || takeoff
      const targetY = takeoff ? anchors.rightRailingPerch[1] + 2.4 : anchors.rightRailingPerch[1]
      const targetX = takeoff ? anchors.rightRailingPerch[0] + 1.8 : anchors.rightRailingPerch[0]
      perchedBirdRef.current.position.x = MathUtils.lerp(perchedBirdRef.current.position.x, targetX, dt * 2.4)
      perchedBirdRef.current.position.y = MathUtils.lerp(perchedBirdRef.current.position.y, targetY, dt * 2.4)

      if (birdHeadRef.current) {
        birdHeadRef.current.rotation.y = MathUtils.lerp(
          birdHeadRef.current.rotation.y,
          headTurn ? 0.65 : -0.15,
          dt * 6,
        )
      }
      if (birdWingLeftRef.current && birdWingRightRef.current) {
        const flap = takeoff ? Math.sin(t * 16) * 0.75 : wingAdjust ? Math.sin(t * 8) * 0.28 : 0.04
        birdWingLeftRef.current.rotation.z = flap
        birdWingRightRef.current.rotation.z = -flap
      }
    }

    // 5. Castle window warm illumination flicker / toggle
    if (windowGlowRef.current) {
      const toggled = hasEvent('castle-window-toggle')
      const targetOp = solar.windowGlow * (toggled ? 0.85 : 0.42) * (0.9 + Math.sin(t * 2.7) * 0.1)
      windowGlowRef.current.opacity = MathUtils.lerp(windowGlowRef.current.opacity, targetOp, dt * 3)
    }

    // 6. Rainwater droplet ripple on wet foreground stone steps
    if (rippleMeshRef.current) {
      const rippling = hasEvent('castle-raindrop-ripple')
      rippleMeshRef.current.visible = rippling
      if (rippling) {
        const pulse = (t * 0.9) % 1
        rippleMeshRef.current.scale.setScalar(0.35 + pulse * 1.35)
        const mat = rippleMeshRef.current.material as MeshBasicMaterial
        mat.opacity = (1 - pulse) * 0.32
      }
    }

    // 7. Occasional distant shooting star at night
    if (shootingStarRef.current) {
      const starActive = hasEvent('castle-shooting-star') && solar.starVisibility > 0.25
      shootingStarRef.current.visible = starActive
      if (starActive) {
        const p = (t * 1.2) % 1
        shootingStarRef.current.position.set(-7.5 + p * 8.5, 5.2 - p * 2.4, -1.2)
        const mat = shootingStarRef.current.material as MeshBasicMaterial
        mat.opacity = Math.sin(p * Math.PI) * 0.85
      }
    }

    // 8. Seasonal particles (petals / fireflies / autumn leaves / winter snow)
    if (seasonPointsRef.current) {
      const attr = seasonPointsRef.current.geometry.attributes.position
      const arr = attr.array as Float32Array
      const isSummer = seasonal.season === 'summer'
      for (let i = 0; i < seasonParticleData.seeds.length; i++) {
        const s = seasonParticleData.seeds[i]
        const dirY = isSummer ? 0.18 : -s.vy
        arr[i * 3] += Math.sin(t * s.sway + s.phase) * dt * 0.42 * speedScale
        arr[i * 3 + 1] += dirY * dt * speedScale
        if (arr[i * 3 + 1] < -5.5) {
          arr[i * 3 + 1] = 5.8
          arr[i * 3] = s.x
        } else if (arr[i * 3 + 1] > 6.2) {
          arr[i * 3 + 1] = -4.5
        }
      }
      attr.needsUpdate = true
    }
  })

  if (companionMode === 'off') return null

  return (
    <group name="castle-living-atmosphere">
      {/* 1. Thin rising smoke from foreground stone braziers */}
      <group ref={smokeGroupRef}>
        {smokeSeeds.map((_, idx) => (
          <mesh key={idx}>
            <circleGeometry args={[0.38, 12]} />
            <meshBasicMaterial color="#cbd5e1" transparent opacity={0.08} depthWrite={false} />
          </mesh>
        ))}
      </group>

      {/* 2. Drifting upper clouds at architectural depth */}
      <group ref={cloudsGroupRef}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[-8 + i * 5.5, 4.7 + (i % 2) * 0.65, -0.8]}>
            <planeGeometry args={[5.8, 1.35]} />
            <meshBasicMaterial
              color={solar.twilightWeight > 0.35 ? '#fbbf24' : solar.dayWeight > 0.45 ? '#f8fafc' : '#475569'}
              transparent
              opacity={0.09}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      {/* 3. Small distant soaring birds */}
      <group ref={distantBirdsRef}>
        {[0, 1, 2].map((i) => (
          <group key={i} scale={0.14}>
            <mesh rotation={[0, 0, 0.32]} position={[-0.4, 0, 0]}>
              <planeGeometry args={[0.9, 0.16]} />
              <meshBasicMaterial color="#0f172a" side={2} />
            </mesh>
            <mesh rotation={[0, 0, -0.32]} position={[0.4, 0, 0]}>
              <planeGeometry args={[0.9, 0.16]} />
              <meshBasicMaterial color="#0f172a" side={2} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 4. Intermittent perched architectural bird on right stone railing */}
      <group ref={perchedBirdRef} position={anchors.rightRailingPerch} visible={false} scale={0.22}>
        <mesh>
          <sphereGeometry args={[0.45, 10, 10]} />
          <meshBasicMaterial color="#1e293b" />
        </mesh>
        <mesh ref={birdHeadRef} position={[0, 0.45, 0.12]}>
          <sphereGeometry args={[0.26, 10, 10]} />
          <meshBasicMaterial color="#0f172a" />
        </mesh>
        <mesh ref={birdWingLeftRef} position={[-0.45, 0.08, 0]}>
          <planeGeometry args={[0.85, 0.25]} />
          <meshBasicMaterial color="#334155" side={2} />
        </mesh>
        <mesh ref={birdWingRightRef} position={[0.45, 0.08, 0]}>
          <planeGeometry args={[0.85, 0.25]} />
          <meshBasicMaterial color="#334155" side={2} />
        </mesh>
      </group>

      {/* 5. Illuminated upper gothic windows toggling softly at twilight & night */}
      <mesh position={anchors.upperWindow1} visible={solar.windowGlow > 0.18}>
        <circleGeometry args={[0.26, 16]} />
        <meshBasicMaterial
          ref={windowGlowRef}
          color="#ffb74d"
          transparent
          opacity={0.38}
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* 6. Rainwater droplet ripple on wet foreground stone steps */}
      <mesh ref={rippleMeshRef} position={anchors.wetStepRipple} rotation={[-Math.PI / 2.4, 0, 0]} visible={false}>
        <ringGeometry args={[0.16, 0.21, 24]} />
        <meshBasicMaterial color="#93c5fd" transparent opacity={0.28} blending={AdditiveBlending} depthWrite={false} />
      </mesh>

      {/* 7. Occasional distant shooting star at night */}
      <mesh ref={shootingStarRef} position={[-4, 4.6, -1.2]} rotation={[0, 0, -0.32]} visible={false}>
        <planeGeometry args={[1.65, 0.045]} />
        <meshBasicMaterial color="#e0f2fe" transparent opacity={0.8} blending={AdditiveBlending} depthWrite={false} />
      </mesh>

      {/* 8. Seasonal physical particles (Spring petals, Summer fireflies, Autumn leaves, Winter snow) */}
      <points ref={seasonPointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[seasonParticleData.pos, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color={new Color(seasonal.particleColor)}
          size={seasonal.season === 'winter' ? 0.095 : 0.11}
          transparent
          opacity={seasonal.season === 'summer' ? 0.55 * solar.nightWeight + 0.25 : 0.78}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  )
}
