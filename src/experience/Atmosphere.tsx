'use client'

import { useMemo } from 'react'
import { useGLTF, Environment, Sky, useTexture } from '@react-three/drei'
import { RepeatWrapping, SRGBColorSpace } from 'three'
import { COLORS, GROUND_TEX, HDRI, MODELS } from './scene.config'
import { prepareModel } from './lib/prepareModel'
import { Safe } from './lib/Safe'
import assetsStatus from '../generated/assets-status.json'

/** Sunset HDRI (Poly Haven) lights and backgrounds the world; drei Sky is the fallback. */
export function Atmosphere() {
  return (
    <>
      {assetsStatus.sunset_sky ? (
        <Safe name="hdri" fallback={<Sky sunPosition={[-120, 8, -200]} turbidity={8} rayleigh={2.4} mieCoefficient={0.006} />}>
          <Environment files={HDRI} background environmentIntensity={0.85} backgroundIntensity={1.1} />
        </Safe>
      ) : (
        <Sky sunPosition={[-120, 8, -200]} turbidity={8} rayleigh={2.4} mieCoefficient={0.006} />
      )}

      <fog attach="fog" args={[COLORS.haze, 55, 420]} />

      {/* Key light aligned with the HDRI sun: low, warm, long shadows */}
      <directionalLight
        castShadow
        position={[-140, 55, -210]}
        intensity={3.2}
        color={COLORS.sunset}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
        shadow-camera-left={-110}
        shadow-camera-right={110}
        shadow-camera-top={110}
        shadow-camera-bottom={-110}
        shadow-camera-near={10}
        shadow-camera-far={600}
      />
      <hemisphereLight args={['#ffd8b0', '#1b2a22', 0.35]} />

      {assetsStatus.ground && (
        <Safe name="ground">
          <Ground />
        </Safe>
      )}
      {assetsStatus.mountain_backdrop && (
        <Safe name="mountains">
          <Mountains />
        </Safe>
      )}
    </>
  )
}

/** Scanned Poly Haven PBR ground under the castle (a ground plane is terrain, not architecture). */
function Ground() {
  const maps = useTexture(
    {
      map: `${GROUND_TEX}/color.webp`,
      normalMap: `${GROUND_TEX}/normal.webp`,
      roughnessMap: `${GROUND_TEX}/roughness.webp`,
    },
    (textures) => {
      const list = Array.isArray(textures) ? textures : Object.values(textures)
      list.forEach((t, idx) => {
        t.wrapS = RepeatWrapping
        t.wrapT = RepeatWrapping
        t.repeat.set(60, 60)
        t.anisotropy = 8
        if (idx === 0) t.colorSpace = SRGBColorSpace
        t.needsUpdate = true
      })
    },
  )

  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, -60]} receiveShadow>
      <planeGeometry args={[900, 900, 1, 1]} />
      <meshStandardMaterial {...maps} envMapIntensity={0.6} />
    </mesh>
  )
}

function Mountains() {
  const { url, position, rotationY, scale } = MODELS.mountains
  const gltf = useGLTF(url)
  const scene = useMemo(() => prepareModel(gltf.scene, { shadows: false, envIntensity: 0.7, glow: false }), [gltf.scene])
  return <primitive object={scene} position={position} rotation-y={rotationY} scale={scale} />
}
