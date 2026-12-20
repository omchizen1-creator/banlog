'use client'

import { Suspense, useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { AdaptiveDpr, Line, OrbitControls, PerformanceMonitor, Preload, Stats } from '@react-three/drei'
import { CatmullRomCurve3, Vector3 } from 'three'
import { Atmosphere } from './Atmosphere'
import { Effects } from './Effects'
import { CameraRig } from './camera/CameraRig'
import { CastleEntrance } from './zones/CastleEntrance'
import { OwlTower } from './zones/OwlTower'
import { Embers } from './effects/Embers'
import { Safe } from './lib/Safe'
import { SHOTS } from './scene.config'

export default function Experience() {
  const [debug] = useState(() =>
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('debug'),
  )
  const [lowFx, setLowFx] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 820px)').matches,
  )
  const [dpr, setDpr] = useState(() => {
    if (typeof window === 'undefined') return 1.5
    const mobile = window.matchMedia('(max-width: 820px)').matches
    return Math.min(window.devicePixelRatio, mobile ? 1.5 : 2)
  })

  return (
    <Canvas
      flat /* tone mapping happens in post (AgX) */
      shadows="soft"
      dpr={dpr}
      gl={{ antialias: false, powerPreference: 'high-performance', stencil: false }}
      camera={{ fov: SHOTS[0].fov, near: 0.1, far: 3000, position: SHOTS[0].pos }}
    >
      <PerformanceMonitor
        onDecline={() => {
          setDpr(1)
          setLowFx(true)
        }}
        onIncline={() => setDpr((d) => Math.min(d + 0.25, Math.min(window.devicePixelRatio, 2)))}
      />
      <AdaptiveDpr pixelated={false} />

      <Suspense fallback={null}>
        <Atmosphere />
        <Safe name="castle_entrance">
          <CastleEntrance />
        </Safe>
        <Safe name="owl_tower">
          <OwlTower />
        </Safe>
        <Embers />
        <Preload all />
      </Suspense>

      {debug ? <DebugTools /> : <CameraRig />}
      <Effects lowFx={lowFx || debug} />
    </Canvas>
  )
}

/** /?debug → free orbit, FPS meter and the camera path drawn in the world. */
function DebugTools() {
  const points = useMemo(() => {
    const c = new CatmullRomCurve3(SHOTS.map((s) => new Vector3(...s.pos)), false, 'centripetal')
    return c.getPoints(400)
  }, [])
  return (
    <>
      <OrbitControls makeDefault target={[-15, 15, -40]} />
      <Line points={points} color="#2dffb0" lineWidth={2} />
      <axesHelper args={[20]} />
      <Stats />
    </>
  )
}
