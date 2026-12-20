'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CatmullRomCurve3, MathUtils, PerspectiveCamera, Vector3 } from 'three'
import { easing } from 'maath'
import { SHOTS } from '../scene.config'
import { useScrollStore } from '../../scroll/store'

/** Shared with post-processing if DOF is enabled. */
export const focusTarget = new Vector3(0, 6, -4.6)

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
 * First-person trembling, frightened walk toward the Owl Door:
 * - Hesitant footsteps coupled to scroll progress while walking down the corridor & stairs (0 -> 0.62)
 * - Layered handheld micro-tremor & heavy anxious breathing that peaks right at the door (p ~ 0.56..0.62)
 * - Sudden awe/calm release as the door parts open (0.60 -> 0.76) and the visitor steps inside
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
    const { progress: p, override } = useScrollStore.getState()
    const { u, i, t } = progressToU(p, stops)

    posCurve.getPoint(u, tmpPos.current)
    lookCurve.getPoint(u, tmpLook.current)

    const fov = MathUtils.lerp(fovs[i], fovs[Math.min(i + 1, fovs.length - 1)], t)

    // Deterministic snap when `?p=` QA override is active
    if (override !== null) {
      cam.position.copy(tmpPos.current)
      look.current.copy(tmpLook.current)
      cam.lookAt(look.current)
      cam.fov = fov
      cam.updateProjectionMatrix()
      focusTarget.copy(look.current)
      return
    }

    const rawVel = Math.abs(p - prevP.current) / Math.max(delta, 0.001)
    prevP.current = p
    stepVelocity.current = MathUtils.lerp(stepVelocity.current, Math.min(rawVel * 8, 1), delta * 6)

    const time = state.clock.elapsedTime

    // Dread builds as we approach & climb the stairs; releases as the door opens (p > 0.64)
    const approachEnvelope = 1 - MathUtils.smoothstep(p, 0.64, 0.78)
    const dreadPeak = MathUtils.smoothstep(p, 0.1, 0.56) * (1 - MathUtils.smoothstep(p, 0.62, 0.74))

    // 1. Hesitant human footsteps (vertical dip + lateral weight shift)
    const stepPhase = p * 56
    const walkWeight = 0.35 + stepVelocity.current * 0.65
    const walkBobY = Math.abs(Math.sin(stepPhase)) * -0.15 * approachEnvelope * walkWeight
    const walkSwayX = Math.sin(stepPhase) * 0.14 * approachEnvelope * walkWeight

    // 2. Nervous handheld micro-tremor (layered harmonics)
    const tremorAmp = (0.022 + dreadPeak * 0.07) * approachEnvelope
    const tremorX =
      (Math.sin(time * 7.7) * 0.5 + Math.sin(time * 13.3) * 0.35 + Math.cos(time * 19.9) * 0.15) * tremorAmp
    const tremorY =
      (Math.cos(time * 6.9) * 0.5 + Math.sin(time * 12.1) * 0.35 + Math.sin(time * 17.5) * 0.15) * tremorAmp

    // 3. Heavy anxious breathing + subtle pointer parallax
    const breathY = Math.sin(time * (1.4 + dreadPeak * 1.15)) * (0.05 + dreadPeak * 0.03)
    const pointerX = state.pointer.x * 0.45
    const pointerY = state.pointer.y * 0.25

    tmpPos.current.x += walkSwayX + tremorX + pointerX
    tmpPos.current.y += walkBobY + tremorY + breathY + pointerY
    tmpLook.current.x += tremorX * 1.9 + state.pointer.x * 0.75
    tmpLook.current.y += tremorY * 1.9 + state.pointer.y * 0.45

    const posDamp = MathUtils.lerp(0.24, 0.14, dreadPeak)
    easing.damp3(cam.position, tmpPos.current, posDamp, delta)
    easing.damp3(look.current, tmpLook.current, 0.26, delta)
    cam.lookAt(look.current)

    // Nervous head-tilt / roll while trembling
    const targetRoll = (Math.sin(stepPhase) * 0.018 * stepVelocity.current + tremorX * 0.24) * approachEnvelope
    cam.rotation.z += targetRoll

    easing.damp(cam, 'fov', fov, 0.42, delta)
    cam.updateProjectionMatrix()

    focusTarget.copy(look.current)
  })

  return null
}
