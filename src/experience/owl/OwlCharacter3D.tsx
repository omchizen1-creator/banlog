'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  Color,
  ConeGeometry,
  CylinderGeometry,
  EdgesGeometry,
  ExtrudeGeometry,
  Group,
  IcosahedronGeometry,
  MathUtils,
  MeshStandardMaterial,
  Shape,
  SphereGeometry,
} from 'three'
import type { BlendedOwlPose } from './owlStateMachine'

/**
 * Creates a clean, sleek swept-wing airfoil shape (horizontal span along +X)
 * that folds naturally flush against the owl's flank when perched and spreads
 * gracefully into a broad raptor silhouette when flying or gliding.
 */
function createWingShape(isOuter: boolean): ExtrudeGeometry {
  const s = new Shape()
  if (!isOuter) {
    // Inner wing covert: smooth swept feather blade from shoulder (0,0) outward to (+0.52, 0)
    s.moveTo(0, 0.14)
    s.quadraticCurveTo(0.26, 0.22, 0.54, 0.08)
    s.lineTo(0.50, -0.24)
    s.quadraticCurveTo(0.24, -0.34, 0, -0.22)
    s.closePath()
  } else {
    // Outer primary feathers: tapered swept wingtip extending cleanly along +X
    s.moveTo(0, 0.09)
    s.quadraticCurveTo(0.28, 0.12, 0.56, -0.02)
    s.lineTo(0.42, -0.14)
    s.lineTo(0.48, -0.20)
    s.lineTo(0.28, -0.24)
    s.quadraticCurveTo(0.12, -0.26, 0, -0.22)
    s.closePath()
  }
  const geom = new ExtrudeGeometry(s, {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 1,
  })
  geom.translate(0, 0, -0.0275)
  geom.computeVertexNormals()
  return geom
}

/**
 * Original Articulated 3D BANLOG Owl Character:
 * Derived from the official DigitalBan / BANLOG cobalt-sapphire owl emblem.
 *
 * Dual artistic forms with smooth metamorphosis (`origamiMorph: 0 -> 1`):
 *  - `0.0` Feathered Sanctuary Owl: atmospheric midnight-indigo & slate plumage
 *    that blends naturally into the moonlit gothic castle.
 *  - `1.0` Folded Cobalt-Blue Origami Owl: crisp flat-shaded faceted paper planes
 *    with architectural crease edges matching «جهانِ بین سطرها».
 *
 * Perched / sleeping posture folds both wings cleanly flush along the torso
 * (zero protruding spikes); flight unfolds the 2-segment swept wings naturally.
 */
export function OwlCharacter3D({
  poseRef,
  scale = 1,
}: {
  poseRef: React.MutableRefObject<BlendedOwlPose>
  scale?: number
}) {
  const rootRef = useRef<Group>(null)
  const bodyRef = useRef<Group>(null)
  const headRef = useRef<Group>(null)
  const leftWingRef = useRef<Group>(null)
  const rightWingRef = useRef<Group>(null)
  const leftWingOuterRef = useRef<Group>(null)
  const rightWingOuterRef = useRef<Group>(null)
  const tailRef = useRef<Group>(null)
  const talonsRef = useRef<Group>(null)
  const leftLidRef = useRef<Group>(null)
  const rightLidRef = useRef<Group>(null)
  const leftPupilRef = useRef<Group>(null)
  const rightPupilRef = useRef<Group>(null)
  const featheredLayerRef = useRef<Group>(null)
  const origamiLayerRef = useRef<Group>(null)

  const materials = useMemo(() => {
    const featheredPrimary = new MeshStandardMaterial({
      color: new Color('#162138'),
      roughness: 0.78,
      metalness: 0.08,
      emissive: new Color('#081226'),
      emissiveIntensity: 0.25,
    })
    const featheredBreast = new MeshStandardMaterial({
      color: new Color('#293d66'),
      roughness: 0.72,
      metalness: 0.05,
      emissive: new Color('#0d1d42'),
      emissiveIntensity: 0.18,
    })
    const featheredHighlight = new MeshStandardMaterial({
      color: new Color('#2655c9'),
      roughness: 0.56,
      metalness: 0.12,
      emissive: new Color('#13338a'),
      emissiveIntensity: 0.34,
    })
    const origamiMain = new MeshStandardMaterial({
      color: new Color('#1842bf'),
      roughness: 0.82,
      metalness: 0.03,
      flatShading: true,
      emissive: new Color('#091c5e'),
      emissiveIntensity: 0.22,
    })
    const origamiLight = new MeshStandardMaterial({
      color: new Color('#2a5de3'),
      roughness: 0.78,
      metalness: 0.03,
      flatShading: true,
      emissive: new Color('#112f8c'),
      emissiveIntensity: 0.24,
    })
    const origamiDark = new MeshStandardMaterial({
      color: new Color('#0d2469'),
      roughness: 0.86,
      metalness: 0.03,
      flatShading: true,
    })
    const eyeIris = new MeshStandardMaterial({
      color: new Color('#ffd97a'),
      emissive: new Color('#f6c453'),
      emissiveIntensity: 1.25,
      roughness: 0.16,
      metalness: 0.1,
    })
    const pupil = new MeshStandardMaterial({
      color: new Color('#04070f'),
      roughness: 0.12,
      metalness: 0.25,
    })
    const beak = new MeshStandardMaterial({
      color: new Color('#eab04d'),
      emissive: new Color('#633b0c'),
      emissiveIntensity: 0.18,
      roughness: 0.42,
      metalness: 0.12,
      flatShading: true,
    })
    const eyelid = new MeshStandardMaterial({
      color: new Color('#112357'),
      roughness: 0.8,
      flatShading: true,
    })
    return {
      featheredPrimary,
      featheredBreast,
      featheredHighlight,
      origamiMain,
      origamiLight,
      origamiDark,
      eyeIris,
      pupil,
      beak,
      eyelid,
    }
  }, [])

  const geoms = useMemo(() => {
    const bodyFacet = new IcosahedronGeometry(0.42, 0)
    const headFacet = new IcosahedronGeometry(0.28, 1)
    const innerWing = createWingShape(false)
    const outerWing = createWingShape(true)
    const earTuft = new ConeGeometry(0.068, 0.24, 4)
    const beakCone = new ConeGeometry(0.056, 0.14, 4)
    const eyeSphere = new SphereGeometry(0.068, 16, 16)
    const pupilSphere = new SphereGeometry(0.036, 12, 12)
    const talonCyl = new CylinderGeometry(0.02, 0.014, 0.18, 6)
    return {
      bodyFacet,
      bodyEdges: new EdgesGeometry(bodyFacet, 20),
      headFacet,
      headEdges: new EdgesGeometry(headFacet, 22),
      innerWing,
      innerWingEdges: new EdgesGeometry(innerWing, 22),
      outerWing,
      earTuft,
      beakCone,
      eyeSphere,
      pupilSphere,
      talonCyl,
    }
  }, [])

  useFrame(() => {
    const pose = poseRef.current
    if (!rootRef.current) return

    const breath = Math.sin(pose.breathPhase) * 0.018
    const flightBob = pose.flapAmp > 0.05 ? -pose.wingFlapAngle * 0.09 : 0

    if (bodyRef.current) {
      bodyRef.current.position.y = pose.crouchY + flightBob
      bodyRef.current.rotation.x = pose.bodyPitch
      const puff = 1 + pose.featherRuffle * 0.05 + breath
      bodyRef.current.scale.set(puff, 1 + breath * 0.5, puff)
    }

    if (headRef.current) {
      headRef.current.rotation.y = pose.headYaw
      headRef.current.rotation.x = pose.headPitch - pose.bodyPitch * 0.5
      headRef.current.rotation.z = pose.headTilt
    }

    const lidCover = MathUtils.clamp(1 - pose.eyeOpen, 0, 1)
    if (leftLidRef.current && rightLidRef.current) {
      leftLidRef.current.scale.y = 0.06 + lidCover * 1.04
      rightLidRef.current.scale.y = 0.06 + lidCover * 1.04
      leftLidRef.current.position.y = 0.058 - lidCover * 0.048
      rightLidRef.current.position.y = 0.058 - lidCover * 0.048
    }

    if (leftPupilRef.current && rightPupilRef.current) {
      leftPupilRef.current.position.x = pose.pupilX
      leftPupilRef.current.position.y = pose.pupilY
      rightPupilRef.current.position.x = pose.pupilX
      rightPupilRef.current.position.y = pose.pupilY
    }

    // Natural wing folding vs flight extension:
    // unfold 0 = folded vertically down flush against flanks (rotation.z = -1.42 / +1.42, tucked inward)
    // unfold 1 = broad outstretched horizontal wings (rotation.z = 0 + flap)
    const unfold = MathUtils.clamp((pose.wingSpread - 0.04) / 1.2, 0, 1)
    const flap = pose.wingFlapAngle * unfold
    const tipLag = pose.wingTipLag * unfold

    if (leftWingRef.current && rightWingRef.current) {
      // Right wing extends along +X; fold downward along -Y when unfold=0 (`-1.42 rad`)
      const foldZ = MathUtils.lerp(-1.42, 0.08, unfold)
      const foldY = MathUtils.lerp(-0.42, -0.06, unfold)
      rightWingRef.current.rotation.z = foldZ + flap
      rightWingRef.current.rotation.y = foldY
      rightWingRef.current.position.x = MathUtils.lerp(0.24, 0.30, unfold)

      // Left wing is mirrored via scale.x = -1, so identical local angles mirror cleanly!
      leftWingRef.current.rotation.z = -(foldZ + flap)
      leftWingRef.current.rotation.y = -foldY
      leftWingRef.current.position.x = -MathUtils.lerp(0.24, 0.30, unfold)
    }

    if (leftWingOuterRef.current && rightWingOuterRef.current) {
      // Outer wingtip tucks smoothly behind inner covert when perched (scale down + angle flush)
      const outerScale = MathUtils.lerp(0.42, 1.0, unfold)
      rightWingOuterRef.current.scale.set(outerScale, outerScale, 1)
      leftWingOuterRef.current.scale.set(outerScale, outerScale, 1)
      rightWingOuterRef.current.rotation.z = MathUtils.lerp(-0.18, tipLag * 0.72, unfold)
      leftWingOuterRef.current.rotation.z = MathUtils.lerp(0.18, -tipLag * 0.72, unfold)
    }

    if (tailRef.current) {
      tailRef.current.scale.x = 0.65 + pose.tailFan * 0.75
      tailRef.current.rotation.x = -0.28 - pose.tailFan * 0.22
    }

    if (talonsRef.current) {
      talonsRef.current.rotation.x = pose.talonTuck * 1.15
      talonsRef.current.position.y = -0.46 + pose.talonTuck * 0.14
    }

    const m = MathUtils.clamp(pose.origamiMorph, 0, 1)
    if (featheredLayerRef.current && origamiLayerRef.current) {
      featheredLayerRef.current.visible = m < 0.96
      origamiLayerRef.current.visible = m > 0.04
      featheredLayerRef.current.scale.setScalar(0.88 + 0.12 * (1 - m))
      origamiLayerRef.current.scale.setScalar(0.88 + 0.12 * m)
    }
  })

  return (
    <group ref={rootRef} scale={scale} name="banlog-living-owl">
      <group ref={bodyRef}>
        {/* ====== FORM A: LIVING FEATHERED SANCTUARY OWL ====== */}
        <group ref={featheredLayerRef}>
          <mesh material={materials.featheredPrimary} scale={[0.84, 1.24, 0.78]} castShadow>
            <sphereGeometry args={[0.38, 22, 20]} />
          </mesh>
          <mesh position={[0, -0.05, 0.18]} material={materials.featheredBreast} scale={[0.66, 0.94, 0.52]}>
            <sphereGeometry args={[0.32, 18, 16]} />
          </mesh>
        </group>

        {/* ====== FORM B: FOLDED COBALT-BLUE ORIGAMI OWL ====== */}
        <group ref={origamiLayerRef} visible={false}>
          <mesh geometry={geoms.bodyFacet} material={materials.origamiMain} scale={[0.82, 1.22, 0.74]} castShadow />
          <lineSegments geometry={geoms.bodyEdges} scale={[0.825, 1.225, 0.745]}>
            <lineBasicMaterial color="#7da6ff" transparent opacity={0.44} />
          </lineSegments>
          <mesh position={[0, -0.04, 0.26]} rotation={[0.16, 0, Math.PI]} material={materials.origamiLight} scale={[0.38, 0.54, 0.15]}>
            <coneGeometry args={[0.56, 1.02, 4]} />
          </mesh>
        </group>

        {/* ====== ARTICULATED HEAD (SIGNATURE TUFTED SILHOUETTE + EYELIDS + TRACKING PUPILS) ====== */}
        <group ref={headRef} position={[0, 0.52, 0.06]}>
          <mesh geometry={geoms.headFacet} material={materials.origamiMain} scale={[1.04, 0.92, 0.96]} castShadow />
          <lineSegments geometry={geoms.headEdges} scale={[1.045, 0.925, 0.965]}>
            <lineBasicMaterial color="#6898ff" transparent opacity={0.28} />
          </lineSegments>

          {/* Signature V-brow */}
          <mesh position={[0, 0.05, 0.22]} rotation={[0.22, 0, Math.PI]} material={materials.origamiLight} scale={[0.2, 0.16, 0.06]}>
            <coneGeometry args={[0.6, 0.74, 3]} />
          </mesh>

          {/* Sharp angled ear tufts */}
          <mesh
            geometry={geoms.earTuft}
            material={materials.featheredHighlight}
            position={[-0.2, 0.24, 0.03]}
            rotation={[0.14, 0.18, 0.44]}
          />
          <mesh
            geometry={geoms.earTuft}
            material={materials.featheredHighlight}
            position={[0.2, 0.24, 0.03]}
            rotation={[0.14, -0.18, -0.44]}
          />

          {/* Curved golden beak */}
          <mesh
            geometry={geoms.beakCone}
            material={materials.beak}
            position={[0, -0.035, 0.29]}
            rotation={[1.72, 0, 0]}
          />

          {/* Left Eye */}
          <group position={[-0.125, 0.035, 0.225]}>
            <mesh geometry={geoms.eyeSphere} material={materials.eyeIris} />
            <group ref={leftPupilRef} position={[0, 0, 0.048]}>
              <mesh geometry={geoms.pupilSphere} material={materials.pupil} />
            </group>
            <group ref={leftLidRef} position={[0, 0.058, 0.012]}>
              <mesh material={materials.eyelid} scale={[1.1, 0.92, 1.04]}>
                <sphereGeometry args={[0.07, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
              </mesh>
            </group>
          </group>

          {/* Right Eye */}
          <group position={[0.125, 0.035, 0.225]}>
            <mesh geometry={geoms.eyeSphere} material={materials.eyeIris} />
            <group ref={rightPupilRef} position={[0, 0, 0.048]}>
              <mesh geometry={geoms.pupilSphere} material={materials.pupil} />
            </group>
            <group ref={rightLidRef} position={[0, 0.058, 0.012]}>
              <mesh material={materials.eyelid} scale={[1.1, 0.92, 1.04]}>
                <sphereGeometry args={[0.07, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
              </mesh>
            </group>
          </group>
        </group>

        {/* ====== RIGHT ARTICULATED SWEPT WING (+X) ====== */}
        <group ref={rightWingRef} position={[0.24, 0.2, -0.02]}>
          <mesh geometry={geoms.innerWing} material={materials.origamiLight} castShadow />
          <lineSegments geometry={geoms.innerWingEdges}>
            <lineBasicMaterial color="#93b8ff" transparent opacity={0.38} />
          </lineSegments>
          <group ref={rightWingOuterRef} position={[0.48, -0.02, -0.01]}>
            <mesh geometry={geoms.outerWing} material={materials.origamiDark} castShadow />
          </group>
        </group>

        {/* ====== LEFT ARTICULATED SWEPT WING (MIRRORED -X) ====== */}
        <group ref={leftWingRef} position={[-0.24, 0.2, -0.02]}>
          <group scale={[-1, 1, 1]}>
            <mesh geometry={geoms.innerWing} material={materials.origamiLight} castShadow />
            <lineSegments geometry={geoms.innerWingEdges}>
              <lineBasicMaterial color="#93b8ff" transparent opacity={0.38} />
            </lineSegments>
            <group ref={leftWingOuterRef} position={[0.48, -0.02, -0.01]}>
              <mesh geometry={geoms.outerWing} material={materials.origamiDark} castShadow />
            </group>
          </group>
        </group>

        {/* ====== FANNED TAIL FEATHERS ====== */}
        <group ref={tailRef} position={[0, -0.4, -0.22]} rotation={[-0.32, 0, 0]}>
          <mesh material={materials.origamiDark} position={[0, -0.2, 0]} rotation={[Math.PI, 0, 0]} scale={[0.38, 0.68, 0.1]}>
            <coneGeometry args={[0.46, 0.78, 4]} />
          </mesh>
          <mesh material={materials.origamiMain} position={[-0.12, -0.16, 0.01]} rotation={[Math.PI, 0, 0.22]} scale={[0.24, 0.56, 0.09]}>
            <coneGeometry args={[0.36, 0.68, 4]} />
          </mesh>
          <mesh material={materials.origamiMain} position={[0.12, -0.16, 0.01]} rotation={[Math.PI, 0, -0.22]} scale={[0.24, 0.56, 0.09]}>
            <coneGeometry args={[0.36, 0.68, 4]} />
          </mesh>
        </group>

        {/* ====== ARTICULATED TALONS ====== */}
        <group ref={talonsRef} position={[0, -0.46, 0.03]}>
          <mesh geometry={geoms.talonCyl} material={materials.beak} position={[-0.11, -0.07, 0]} />
          <mesh geometry={geoms.talonCyl} material={materials.beak} position={[0.11, -0.07, 0]} />
        </group>
      </group>
    </group>
  )
}
