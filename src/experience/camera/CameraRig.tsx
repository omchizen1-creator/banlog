'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CatmullRomCurve3, MathUtils, PerspectiveCamera, Vector3 } from 'three'
import { easing } from 'maath'
import { SHOTS } from '../scene.config'
import { useScrollStore } from '../../scroll/store'

/** Shared with the DOF effect so focus always follows what the camera looks at. */
export const focusTarget = new Vector3(0, 8, 0)

/** Map non-uniform shot timing to the index-parameterised CatmullRom curve. */
function progressToU(p: number, stops: number[]) {
  const n = stops.length
  if (p <= stops[0]) return { u: 0, i: 0, t: 0 }
  if (p >= stops[n - 1]) return { u: 1, i: n - 2, t: 1 }
  let i = 0
  while (i < n - 2 && p > stops[i + 1]) i++
  const t = (p - stops[i]) / (stops[i + 1] - stops[i])
  return { u: (i + t) / (n - 1), i, t }
}

/**
 * First-person nervous/trembling camera rig:
 * - Footstep cadence coupled to scroll progress during the approach (p: 0 -> 0.56)
 * - Layered handheld micro-tremor & anxious breathing that swells as we near the sealed gate
 * - Sudden calm/wonder release as the gate opens and pulls the viewer inside
 */
export function CameraRig() {
  const { posCurve, lookCurve, stops, fovs } = useMemo(
    () => ({
      posCurve: new CatmullRomCurve3(SHOTS.map((s) => new Vector3(...s.pos)), false, 'centripetal'),
      lookCurve: new CatmullRomCurve3(SHOTS.map((s) => new Vector3(...s.look)), false, 'centripetal'),
      stops: SHOTS.map((s) => s.at),
      fovs: SHOTS.map((s) => s.fov),
    }),
    [],
  )

  const look = useRef(new Vector3(...SHOTS[0].look))
  const tmpPos = useRef(new Vector3())
  const tmpLook = useRef(new Vector3())
  const prevP = useRef(0)
  const stepVelocity = useRef(0)

  useFrame((state, dt) => {
    const cam = state.camera as PerspectiveCamera
    const delta = Math.min(dt, 1 / 20)
    const p = useScrollStore.getState().progress
    const { u, i, t } = progressToU(p, stops)

    posCurve.getPoint(u, tmpPos.current)
    lookCurve.getPoint(u, tmpLook.current)

    // Scroll speed drives footstep weight; decays smoothly when user pauses
    const rawVel = Math.abs(p - prevP.current) / Math.max(delta, 0.001)
    prevP.current = p
    stepVelocity.current = MathUtils.lerp(stepVelocity.current, Math.min(rawVel * 8, 1), delta * 6)

    const time = state.clock.elapsedTime

    // Suspense envelope: rises steadily approaching the gate, peaks at p=0.38..0.44, releases after entry
    const approachEnvelope = 1 - MathUtils.smoothstep(p, 0.52, 0.68)
    const dreadPeak = MathUtils.smoothstep(p, 0.08, 0.4) * (1 - MathUtils.smoothstep(p, 0.44, 0.58))

    // 1. Hesitant human footsteps (vertical dip + subtle left-right weight shift)
    const stepPhase = p * 54
    const walkBobY = Math.abs(Math.sin(stepPhase)) * -0.14 * approachEnvelope * (0.35 + stepVelocity.current * 0.65)
    const walkSwayX = Math.sin(stepPhase) * 0.16 * approachEnvelope * (0.35 + stepVelocity.current * 0.65)

    // 2. Nervous handheld micro-tremor (layered high-frequency harmonics)
    const tremorAmp = (0.025 + dreadPeak * 0.075) * approachEnvelope
    const tremorX = (Math.sin(time * 7.3) * 0.5 + Math.sin(time * 13.1) * 0.35 + Math.cos(time * 19.7) * 0.15) * tremorAmp
    const tremorY = (Math.cos(time * 6.7) * 0.5 + Math.sin(time * 11.9) * 0.35 + Math.sin(time * 17.3) * 0.15) * tremorAmp

    // 3. Heavy anxious breathing + subtle pointer look parallax
    const breathY = Math.sin(time * (1.35 + dreadPeak * 1.1)) * (0.055 + dreadPeak * 0.03)
    const pointerX = state.pointer.x * 0.55
    const pointerY = state.pointer.y * 0.32

    tmpPos.current.x += walkSwayX + tremorX + pointerX
    tmpPos.current.y += walkBobY + tremorY + breathY + pointerY
    tmpLook.current.x += tremorX * 1.8 + state.pointer.x * 0.9
    tmpLook.current.y += tremorY * 1.8 + state.pointer.y * 0.5

    // Responsive handheld damping (tighter during dread, smoother after passing through gate)
    const posDamp = MathUtils.lerp(0.24, 0.14, dreadPeak)
    easing.damp3(cam.position, tmpPos.current, posDamp, delta)
    easing.damp3(look.current, tmpLook.current, 0.28, delta)
    cam.lookAt(look.current)

    // Subtle human head-tilt / nervous roll during walking & dread
    const targetRoll = (Math.sin(stepPhase) * 0.018 * stepVelocity.current + tremorX * 0.22) * approachEnvelope
    cam.rotation.z += targetRoll

    const fov = MathUtils.lerp(fovs[i], fovs[Math.min(i + 1, fovs.length - 1)], t)
    easing.damp(cam, 'fov', fov, 0.45, delta)
    cam.updateProjectionMatrix()

    focusTarget.copy(look.current)
  })

  return null
}
