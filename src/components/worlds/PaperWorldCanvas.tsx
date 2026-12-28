'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { AdaptiveDpr, PerformanceMonitor } from '@react-three/drei'
import {
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  DoubleSide,
  Group,
  MathUtils,
  Vector3,
} from 'three'
import { OwlCharacter3D } from '../../experience/owl/OwlCharacter3D'
import {
  clampGaze,
  computePaperWorldOwlTargets,
  createInitialBlendedPose,
  stepBlendedOwlPose,
} from '../../experience/owl/owlStateMachine'
import { usePreferencesStore } from '../../store/usePreferencesStore'

/**
 * Generates a sculpted 3D woven crimson bookmark ribbon mesh following an S-curve
 * from foreground bottom-center deep into the layered manuscript valley.
 */
function buildRibbonGeometry(curve: CatmullRomCurve3, segments = 120): BufferGeometry {
  const positions: number[] = []
  const normals: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  const up = new Vector3(0, 1, 0)
  const pt = new Vector3()
  const tangent = new Vector3()
  const side = new Vector3()

  for (let i = 0; i <= segments; i++) {
    const u = i / segments
    curve.getPoint(u, pt)
    curve.getTangent(u, tangent).normalize()
    side.crossVectors(tangent, up).normalize()

    // Wide tactile silk ribbon in foreground tapering dramatically toward distant horizon
    const halfW = MathUtils.lerp(0.86, 0.06, Math.pow(u, 0.72))
    const leftX = pt.x - side.x * halfW
    const leftY = pt.y - side.y * halfW
    const leftZ = pt.z - side.z * halfW

    const rightX = pt.x + side.x * halfW
    const rightY = pt.y + side.y * halfW
    const rightZ = pt.z + side.z * halfW

    positions.push(leftX, leftY, leftZ, rightX, rightY, rightZ)
    normals.push(0, 1, 0.15, 0, 1, 0.15)
    uvs.push(0, u * 8, 1, u * 8)

    if (i < segments) {
      const a = i * 2
      const b = a + 1
      const c = a + 2
      const d = a + 3
      indices.push(a, b, c, b, d, c)
    }
  }

  const geom = new BufferGeometry()
  geom.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  geom.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3))
  geom.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2))
  geom.setIndex(indices)
  geom.computeVertexNormals()
  return geom
}

function PaperWorldScene({ active }: { active: boolean }) {
  const companionMode = usePreferencesStore((s) => s.companionMode)
  const focusedStoryIndex = usePreferencesStore((s) => s.focusedStoryIndex)
  const curiousTarget = usePreferencesStore((s) => s.curiousTarget)

  const owlHolderRef = useRef<Group>(null)
  const birdsRef = useRef<Group>(null)
  const poseRef = useRef(createInitialBlendedPose(1))
  const entryRef = useRef(0)
  const hopRef = useRef(1)
  const prevStoryRef = useRef(focusedStoryIndex)
  const idleRef = useRef(0)
  const lastPointer = useRef({ x: 0, y: 0 })

  // S-curve crimson bookmark ribbon winding from foreground into the distant manuscript valley
  const ribbonCurve = useMemo(
    () =>
      new CatmullRomCurve3(
        [
          new Vector3(0.45, -2.25, 3.9),
          new Vector3(-0.15, -1.62, 2.2), // Foreground Owl perch anchor (Story 0)
          new Vector3(-1.35, -1.2, 0.2), // Mid-left curve (Story 1)
          new Vector3(-0.45, -0.82, -2.1), // Winding right
          new Vector3(-1.15, -0.52, -4.6), // Mid-horizon bend (Story 2)
          new Vector3(-0.1, -0.35, -7.8), // Distant valley vanish
        ],
        false,
        'centripetal',
      ),
    [],
  )

  const ribbonGeom = useMemo(() => buildRibbonGeometry(ribbonCurve, 128), [ribbonCurve])

  // Three spatial perches right along the foreground woven crimson ribbon (never overlapping text)
  const storyPerches = useMemo(
    () => [
      { pos: new Vector3(-0.34, -1.26, 2.25), yaw: 0.45 }, // Facing Astronaut (Story 1)
      { pos: new Vector3(-0.72, -1.16, 1.55), yaw: -0.42 }, // Facing Floating City (Story 2)
      { pos: new Vector3(-0.08, -1.32, 2.55), yaw: 0.65 }, // Facing Flying Whale (Story 3)
    ],
    [],
  )

  const fromPos = useRef(new Vector3(-0.34, -1.26, 2.25))
  const currentPos = useRef(new Vector3(0.95, 0.05, 1.25))
  const tmpTarget = useRef(new Vector3())

  useEffect(() => {
    if (prevStoryRef.current !== focusedStoryIndex) {
      fromPos.current.copy(currentPos.current)
      hopRef.current = 0
      prevStoryRef.current = focusedStoryIndex
      idleRef.current = 0
    }
  }, [focusedStoryIndex])

  useFrame((state, dt) => {
    if (!active) return
    const delta = Math.min(dt, 1 / 20)
    const time = state.clock.elapsedTime
    const reduced = companionMode === 'reduced'

    // Track pointer activity for natural idle resting state
    const px = state.pointer.x
    const py = state.pointer.y
    if (Math.hypot(px - lastPointer.current.x, py - lastPointer.current.y) > 0.01 || curiousTarget.active) {
      idleRef.current = 0
      lastPointer.current = { x: px, y: py }
    } else {
      idleRef.current += delta
    }

    // Advance landing entry smoothly when section becomes visible
    if (entryRef.current < 1) {
      entryRef.current = Math.min(1, entryRef.current + (reduced ? 1 : delta * 1.45))
    }

    // Advance short graceful ribbon-hop when switching stories
    if (hopRef.current < 1) {
      hopRef.current = Math.min(1, hopRef.current + (reduced ? 1 : delta * 1.35))
    }

    const perch = storyPerches[focusedStoryIndex % storyPerches.length]
    const targets = computePaperWorldOwlTargets({
      entryProgress: entryRef.current,
      hopProgress: hopRef.current,
      isCurious: curiousTarget.active,
      idleSeconds: idleRef.current,
      reducedMotion: reduced,
    })

    if (owlHolderRef.current && companionMode !== 'off') {
      if (entryRef.current < 1 && !reduced) {
        const t = entryRef.current
        const ease = 1 - Math.pow(1 - t, 3)
        tmpTarget.current.set(
          MathUtils.lerp(0.95, perch.pos.x, ease),
          MathUtils.lerp(0.05, perch.pos.y, ease) + Math.sin(t * Math.PI) * 0.34,
          MathUtils.lerp(1.25, perch.pos.z, ease),
        )
        currentPos.current.copy(tmpTarget.current)
        owlHolderRef.current.rotation.z = Math.sin(t * Math.PI) * 0.25
      } else if (hopRef.current < 1 && !reduced) {
        const t = hopRef.current
        const ease = t * t * (3 - 2 * t)
        currentPos.current.lerpVectors(fromPos.current, perch.pos, ease)
        currentPos.current.y += Math.sin(t * Math.PI) * 0.45
        owlHolderRef.current.rotation.z = Math.sin(t * Math.PI) * (perch.pos.x > fromPos.current.x ? -0.22 : 0.22)
      } else {
        currentPos.current.lerp(perch.pos, 1 - Math.exp(-delta * 7))
        owlHolderRef.current.rotation.z = MathUtils.lerp(owlHolderRef.current.rotation.z, 0, delta * 7)
      }

      owlHolderRef.current.position.copy(currentPos.current)
      const desiredYaw = curiousTarget.active ? perch.yaw + curiousTarget.nx * 0.4 : perch.yaw + px * 0.18
      owlHolderRef.current.rotation.y = MathUtils.lerp(owlHolderRef.current.rotation.y, desiredYaw, delta * 6)

      const gaze = curiousTarget.active
        ? clampGaze(curiousTarget.nx, curiousTarget.ny + 0.12)
        : clampGaze(px * 0.85, py * 0.65)
      stepBlendedOwlPose(poseRef.current, targets, gaze, delta, time)
    }

    // Subtle soaring origami birds in upper cobalt sky
    if (birdsRef.current && !reduced) {
      birdsRef.current.children.forEach((bird, idx) => {
        const phase = time * (0.45 + idx * 0.08) + idx * 1.8
        bird.position.x = -3.6 + ((phase * 0.9) % 8.5)
        bird.position.y = 1.65 + Math.sin(phase * 1.4) * 0.25 + (idx % 3) * 0.28
        bird.rotation.z = Math.sin(time * 5.2 + idx) * 0.24
      })
    }
  })

  return (
    <>
      <ambientLight intensity={0.78} color="#dbeafe" />
      <directionalLight position={[4, 7, 5]} intensity={1.85} color="#fff3dc" castShadow />
      <directionalLight position={[-5, 3, 4]} intensity={0.95} color="#60a5fa" />
      <pointLight position={[0, -0.4, 3.6]} intensity={1.1} color="#ff5d47" distance={6.5} />

      {/* 3D Tactile Woven Crimson Bookmark Ribbon */}
      <mesh geometry={ribbonGeom} receiveShadow>
        <meshStandardMaterial
          color="#d21d16"
          emissive="#5c0805"
          emissiveIntensity={0.32}
          roughness={0.82}
          metalness={0.04}
          side={DoubleSide}
        />
      </mesh>
      <mesh geometry={ribbonGeom} position={[0, -0.055, -0.04]}>
        <meshBasicMaterial color="#1f0708" transparent opacity={0.42} side={DoubleSide} />
      </mesh>

      {/* Living Folded Cobalt-Blue Origami Owl perched cleanly on the foreground crimson ribbon */}
      {companionMode !== 'off' && (
        <group ref={owlHolderRef} position={[-0.34, -1.26, 2.25]} name="paper-world-origami-owl">
          <OwlCharacter3D poseRef={poseRef} scale={0.38} />
        </group>
      )}

      {/* Minimal tiny folded cream origami birds drifting across the cobalt sky */}
      <group ref={birdsRef}>
        {[0, 1, 2, 3].map((i) => (
          <group key={i} position={[-2.2 + i * 1.4, 1.8 + i * 0.16, -2.5 - i * 0.6]} scale={0.14}>
            <mesh rotation={[0.2, 0.4, 0.35]}>
              <coneGeometry args={[0.8, 1.4, 3]} />
              <meshStandardMaterial color="#f6ecd9" roughness={0.85} flatShading />
            </mesh>
          </group>
        ))}
      </group>
    </>
  )
}

export function PaperWorldCanvas({ active }: { active: boolean }) {
  const [webglOk] = useState(() => {
    if (typeof document === 'undefined') return true
    try {
      const testCanvas = document.createElement('canvas')
      return Boolean(testCanvas.getContext('webgl2') || testCanvas.getContext('webgl'))
    } catch {
      return false
    }
  })
  const [dpr, setDpr] = useState(1.25)

  if (!webglOk) {
    // Graceful non-WebGL visual fallback: sculpted SVG crimson bookmark ribbon + folded cobalt origami owl
    return (
      <div className="pw-fallback-canvas" aria-hidden>
        <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" className="pw-fallback-svg">
          <path
            d="M 520 900 C 610 730, 820 690, 960 560 C 1060 470, 740 430, 780 350 C 810 290, 930 270, 860 220"
            fill="none"
            stroke="#d21d16"
            strokeWidth="76"
            strokeLinecap="round"
          />
          <g transform="translate(715, 650)">
            <polygon points="0,-54 24,-18 16,38 -16,38 -24,-18" fill="#1b45c7" stroke="#7da6ff" strokeWidth="1.5" />
            <polygon points="-22,-32 -14,-62 -2,-36" fill="#2f64ed" />
            <polygon points="22,-32 14,-62 2,-36" fill="#2f64ed" />
            <circle cx="-9" cy="-22" r="4.5" fill="#ffe08a" />
            <circle cx="9" cy="-22" r="4.5" fill="#ffe08a" />
          </g>
        </svg>
      </div>
    )
  }

  return (
    <div className="pw-canvas-wrap" aria-hidden>
      <Canvas
        frameloop={active ? 'always' : 'demand'}
        dpr={dpr}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance', stencil: false }}
        camera={{ position: [0, 0.35, 6.2], fov: 38, near: 0.1, far: 45 }}
      >
        <PerformanceMonitor
          onDecline={() => setDpr(1)}
          onIncline={() => setDpr(Math.min(window.devicePixelRatio || 1.5, 1.75))}
        />
        <AdaptiveDpr pixelated={false} />
        <PaperWorldScene active={active} />
      </Canvas>
    </div>
  )
}
