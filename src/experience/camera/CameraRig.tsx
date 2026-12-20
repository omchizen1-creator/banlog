'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CatmullRomCurve3, MathUtils, PerspectiveCamera, Vector3 } from 'three'
import { easing } from 'maath'
import { SHOTS } from '../scene.config'
import { useScrollStore } from '../../scroll/store'

/** Shared with the DOF effect so focus always follows what the camera looks at. */
export const focusTarget = new Vector3(0, 10, 0)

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

  useFrame((state, dt) => {
    const cam = state.camera as PerspectiveCamera
    const delta = Math.min(dt, 1 / 20)
    const p = useScrollStore.getState().progress
    const { u, i, t } = progressToU(p, stops)

    posCurve.getPoint(u, tmpPos.current)
    lookCurve.getPoint(u, tmpLook.current)

    // Organic "operator" breathing + gentle pointer parallax
    const time = state.clock.elapsedTime
    tmpPos.current.x += Math.sin(time * 0.37) * 0.12 + state.pointer.x * 0.9
    tmpPos.current.y += Math.sin(time * 0.53) * 0.08 + state.pointer.y * 0.45

    easing.damp3(cam.position, tmpPos.current, 0.32, delta)
    easing.damp3(look.current, tmpLook.current, 0.42, delta)
    cam.lookAt(look.current)

    const fov = MathUtils.lerp(fovs[i], fovs[Math.min(i + 1, fovs.length - 1)], t)
    easing.damp(cam, 'fov', fov, 0.5, delta)
    cam.updateProjectionMatrix()

    focusTarget.copy(look.current)
  })

  return null
}
