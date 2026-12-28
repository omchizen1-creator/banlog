'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CatmullRomCurve3, Group, MathUtils, PointLight, Vector3 } from 'three'
import { DOOR_WORLD } from '../scene.config'
import { useScrollStore } from '../../scroll/store'
import { usePreferencesStore } from '../../store/usePreferencesStore'
import { OwlCharacter3D } from './OwlCharacter3D'
import {
  clampGaze,
  computeCastleOwlTargets,
  createInitialBlendedPose,
  stepBlendedOwlPose,
} from './owlStateMachine'

/**
 * Section 01 — The Living Owl Guide inside the Castle Sanctuary:
 * - Perched (`SLEEPING`) on the left stone lantern parapet at p=0.00
 * - Wakes up (`AWAKENING` -> `OBSERVING`), turns toward the golden Owl Door
 * - Prepares flight & bursts off (`PREPARING_FLIGHT` -> `TAKING_OFF`) with subtle drifting feathers
 * - Flies & glides along a sculpted 3D spline ahead of the camera up the wet stone stairs
 * - Swoops through the parting golden Owl Door leaves (p=0.55..0.76) into the interior hall
 * - Initiates paper-fold metamorphosis (`origamiMorph: 0 -> 1`) as manuscript sheets rise
 */
export function CastleOwlGuide() {
  const companionMode = usePreferencesStore((s) => s.companionMode)
  const holderRef = useRef<Group>(null)
  const rimLightRef = useRef<PointLight>(null)
  const feathersRef = useRef<Group>(null)
  const poseRef = useRef(createInitialBlendedPose(0))

  const prevP = useRef(0)
  const idleRef = useRef(0)
  const tmpPos = useRef(new Vector3())
  const tmpAhead = useRef(new Vector3())

  // Architectural 3D flight path staying gracefully ahead of the camera up the steps and through the parting Owl Door
  const flightCurve = useMemo(
    () =>
      new CatmullRomCurve3(
        [
          new Vector3(-3.15, -0.82, 5.8), // 0.00 Perched naturally on left stone balustrade
          new Vector3(-2.1, 0.15, 4.4), // Takeoff lift arc
          new Vector3(-0.35, 1.15, 2.2), // Sweeping ahead past hooded lantern statues
          new Vector3(1.25, 1.48, -0.4), // Gliding ahead into the parting golden Owl Door
          new Vector3(DOOR_WORLD.seamX, DOOR_WORLD.centerY + 0.08, -2.1), // Swooping inside the open gothic archway!
          new Vector3(DOOR_WORLD.seamX + 0.25, DOOR_WORLD.centerY + 0.02, -4.4), // Inside the cathedral hall
          new Vector3(DOOR_WORLD.seamX, DOOR_WORLD.centerY + 0.25, -6.4), // Paper-fold metamorphosis threshold
        ],
        false,
        'centripetal',
      ),
    [],
  )

  // Subtle floating paper/feather flakes triggered on takeoff & paper-fold metamorphosis
  const featherSeeds = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        ox: Math.sin(i * 2.17) * 0.75,
        oy: Math.cos(i * 1.43) * 0.45,
        oz: Math.sin(i * 3.11) * 0.65,
        speed: 0.7 + (i % 5) * 0.22,
        rot: i * 0.9,
      })),
    [],
  )

  useFrame((state, dt) => {
    if (companionMode === 'off' || !holderRef.current) return

    const delta = Math.min(dt, 1 / 20)
    const time = state.clock.elapsedTime
    const p = useScrollStore.getState().progress
    const scrollVel = Math.abs(p - prevP.current) / Math.max(delta, 0.001)
    prevP.current = p

    if (scrollVel < 0.02 && p < 0.04) idleRef.current += delta
    else idleRef.current = 0

    const reduced = companionMode === 'reduced'
    const targets = computeCastleOwlTargets(p, scrollVel, idleRef.current, reduced)

    // Flight curve parameter u: stays perched until p=0.19, then sweeps smoothly to p=1.0
    const flightU = MathUtils.clamp((p - 0.19) / 0.81, 0, 1)
    const easedU = flightU * flightU * (3 - 2 * flightU)
    flightCurve.getPoint(easedU, tmpPos.current)
    flightCurve.getPoint(Math.min(1, easedU + 0.03), tmpAhead.current)

    // Slight graceful hover sway while airborne
    const airborne = MathUtils.smoothstep(p, 0.2, 0.32)
    if (!reduced && airborne > 0.01) {
      tmpPos.current.y += Math.sin(time * 2.4) * 0.07 * airborne
      tmpPos.current.x += Math.cos(time * 1.5) * 0.05 * airborne
    }

    holderRef.current.position.lerp(tmpPos.current, 1 - Math.exp(-delta * 9))

    // Natural yaw + banking roll along the flight tangent
    if (p < 0.12) {
      // Perched looking slightly toward the visitor at the foot of the stairs
      const targetYaw = 0.45 + state.pointer.x * 0.22
      holderRef.current.rotation.y = MathUtils.lerp(holderRef.current.rotation.y, targetYaw, delta * 5)
      holderRef.current.rotation.z = MathUtils.lerp(holderRef.current.rotation.z, 0, delta * 6)
    } else if (p < 0.2) {
      // Turns deliberately toward the golden Owl Door before takeoff!
      holderRef.current.rotation.y = MathUtils.lerp(holderRef.current.rotation.y, 2.35, delta * 6)
      holderRef.current.rotation.z = MathUtils.lerp(holderRef.current.rotation.z, 0, delta * 6)
    } else {
      const dirX = tmpAhead.current.x - tmpPos.current.x
      const dirZ = tmpAhead.current.z - tmpPos.current.z
      const targetYaw = Math.atan2(dirX, dirZ)
      // Bank naturally into turns
      const targetBank = MathUtils.clamp(-dirX * 1.15, -0.45, 0.45)
      holderRef.current.rotation.y = MathUtils.lerp(holderRef.current.rotation.y, targetYaw, delta * 6.5)
      holderRef.current.rotation.z = MathUtils.lerp(holderRef.current.rotation.z, targetBank, delta * 5.5)
    }

    // Gaze tracks visitor cursor while perched/observing, looks ahead during flight
    const gaze =
      p < 0.17
        ? clampGaze(state.pointer.x, state.pointer.y)
        : clampGaze(state.pointer.x * 0.25, 0.05)

    stepBlendedOwlPose(poseRef.current, targets, gaze, delta, time)

    // Subtle sapphire-emerald rim light accompanying the owl
    if (rimLightRef.current) {
      rimLightRef.current.intensity = 1.6 + targets.origamiMorph * 2.2 + targets.featherRuffle * 0.8
    }

    // Drifting feathers / unfolding paper shards on takeoff & metamorphosis
    if (feathersRef.current) {
      const burst =
        MathUtils.smoothstep(p, 0.19, 0.26) * (1 - MathUtils.smoothstep(p, 0.34, 0.46)) +
        MathUtils.smoothstep(p, 0.76, 0.96)
      feathersRef.current.visible = !reduced && burst > 0.02
      feathersRef.current.children.forEach((child, idx) => {
        const seed = featherSeeds[idx]
        const drift = (time * seed.speed + idx * 0.37) % 2.4
        child.position.set(
          seed.ox * (0.4 + drift * 0.65),
          seed.oy - drift * 0.35,
          seed.oz + drift * 0.45,
        )
        child.rotation.set(seed.rot + time * 1.4, seed.rot + time * 0.9, time * 1.1)
        const s = burst * (1 - drift / 2.4) * (0.65 + targets.origamiMorph * 0.7)
        child.scale.setScalar(Math.max(0.001, s))
      })
    }
  })

  if (companionMode === 'off') return null

  return (
    <group ref={holderRef} position={[-3.15, -0.82, 5.8]} name="castle-owl-guide">
      <pointLight ref={rimLightRef} position={[0, 0.6, 0.85]} color="#6aa4ff" intensity={1.4} distance={4.8} />
      <OwlCharacter3D poseRef={poseRef} scale={0.44} />

      {/* Subtle feathers & unfolding paper sheets shed on takeoff & metamorphosis */}
      <group ref={feathersRef} visible={false}>
        {featherSeeds.map((_, idx) => (
          <mesh key={idx}>
            <planeGeometry args={[0.16, 0.22]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#f4ead5' : '#3b73f0'}
              emissive={idx % 2 === 0 ? '#d8c5a0' : '#1e40af'}
              emissiveIntensity={0.45}
              roughness={0.7}
              side={2}
            />
          </mesh>
        ))}
      </group>
    </group>
  )
}
