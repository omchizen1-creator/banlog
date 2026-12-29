'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import { Color, MathUtils, ShaderMaterial, SRGBColorSpace } from 'three'
import { uvToWorld } from '../scene.config'
import { usePreferencesStore } from '../../store/usePreferencesStore'
import { sampleEnvironmentalWind } from '../../lib/living-world/windModel'

const OWL_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

/**
 * Photorealistic Eurasian Eagle-Owl Anatomical Micro-Animation Shader:
 * - Natural breathing: gentle chest-only displacement (talons stay 100% locked to stone)
 * - Anatomical eyelid blinking: blends cleanly into the aligned closed-eyelid frame in the eye mask
 * - Subtle intermittent head turn: blends smoothly into the aligned head-turn frame in the head/neck ruff
 * - Wind feather shimmer: delicate wind-driven flutter restricted to ear tufts & outer shoulder contour
 * - Physical lighting: real Tehran solar exposure + flickering amber rim light from the adjacent lantern
 */
const OWL_FRAG = /* glsl */ `
  uniform sampler2D uBaseTex;
  uniform sampler2D uBlinkTex;
  uniform sampler2D uLookTex;
  uniform float uTime;
  uniform float uBreath;
  uniform float uBlink;
  uniform float uLook;
  uniform float uWind;
  uniform vec3 uAmbientTint;
  uniform float uRimIntensity;
  uniform vec3 uRimColor;
  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;

    // 1. Subtle chest-only breathing (talons below y=0.18 remain 100% anchored to stone)
    float chestMask = smoothstep(0.18, 0.36, uv.y) * smoothstep(0.68, 0.44, uv.y)
                    * smoothstep(0.18, 0.42, uv.x) * smoothstep(0.84, 0.58, uv.x);
    uv.y -= uBreath * chestMask * 0.0042;
    uv.x += uBreath * chestMask * (uv.x - 0.5) * 0.005;

    // 2. Delicate wind-driven flutter on ear tufts & outer wing tips only
    float tuftMask = smoothstep(0.80, 0.94, uv.y);
    uv.x += sin(uTime * 4.2 + uv.y * 14.0) * uWind * tuftMask * 0.0022;

    vec4 baseSample = texture2D(uBaseTex, uv);
    vec4 blinkSample = texture2D(uBlinkTex, uv);
    vec4 lookSample = texture2D(uLookTex, uv);

    // 3. Smooth anatomical head-turn blend confined to upper head & neck ruff
    float headMask = smoothstep(0.56, 0.72, uv.y);
    vec4 posed = mix(baseSample, lookSample, uLook * headMask);

    // 4. Anatomical eyelid blink confined strictly to the eyes region (only when not mid-head-turn)
    float eyeMask = smoothstep(0.64, 0.72, uv.y) * smoothstep(0.86, 0.79, uv.y)
                  * smoothstep(0.32, 0.42, uv.x) * smoothstep(0.76, 0.64, uv.x);
    float blinkBlend = uBlink * eyeMask * (1.0 - uLook * 0.75);
    vec4 finalSample = mix(posed, blinkSample, blinkBlend);

    if (finalSample.a < 0.03) discard;

    // 5. Physical environmental exposure + nearby left-statue lantern rim light on the right edge
    vec3 col = finalSample.rgb * uAmbientTint;

    // Warm directional rim along the right-facing plumage (facing the statue lantern)
    float rightRim = smoothstep(0.46, 0.76, uv.x) * smoothstep(0.14, 0.68, uv.y);
    col += uRimColor * rightRim * uRimIntensity * 0.34;

    // Subtle stone contact occlusion right at the talons
    float footOcclusion = mix(0.62, 1.0, smoothstep(0.02, 0.14, uv.y));
    col *= footOcclusion;

    gl_FragColor = vec4(clamp(col, 0.0, 1.15), finalSample.a);
  }
`

const SHADOW_FRAG = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float contact = exp(-dot(p * vec2(1.4, 2.2), p * vec2(1.4, 2.2)) * 2.8);
    float ambient = exp(-dot(p * vec2(0.95, 1.45), p * vec2(0.95, 1.45)) * 1.4) * 0.42;
    float a = clamp(contact * 0.78 + ambient, 0.0, 0.85);
    gl_FragColor = vec4(0.02, 0.03, 0.06, a);
  }
`

/**
 * Photorealistic Eurasian Eagle-Owl (Bubo bubo) perched naturally on the inner gothic stone balustrade
 * beside the left lantern-bearing statue — visible on both desktop and portrait mobile viewports.
 */
export function CastleEagleOwl({ lookCue = 0 }: { lookCue?: number }) {
  const [baseTex, blinkTex, lookTex] = useTexture(
    [
      '/assets/owl/castle-eagle-owl-base.webp',
      '/assets/owl/castle-eagle-owl-blink.webp',
      '/assets/owl/castle-eagle-owl-look.webp',
    ],
    (textures) => {
      const list = Array.isArray(textures) ? textures : [textures]
      list.forEach((t) => {
        t.colorSpace = SRGBColorSpace
        t.anisotropy = 8
      })
    },
  )

  const companionMode = usePreferencesStore((s) => s.companionMode)
  const solar = usePreferencesStore((s) => s.solar)
  const matRef = useRef<ShaderMaterial>(null)

  // Stateful micro-animation timers (never synchronized robotic loops)
  const animRef = useRef({
    nextBlinkAt: 4.5,
    blinkProgress: 0,
    blinking: false,
    nextLookAt: 8.5,
    lookTarget: 0,
    lookCurrent: 0,
    lookHoldUntil: 0,
    dayRestUntil: 0,
  })

  // Perched on the inner left stone balustrade post beside the lantern-bearing statue:
  // Naturally grips real stone architecture AND stays inside portrait mobile camera framing.
  const owlPerchPos = useMemo(() => uvToWorld(0.356, 0.562, 1.28), [])

  const uniforms = useMemo(
    () => ({
      uBaseTex: { value: baseTex },
      uBlinkTex: { value: blinkTex },
      uLookTex: { value: lookTex },
      uTime: { value: 0 },
      uBreath: { value: 0 },
      uBlink: { value: 0 },
      uLook: { value: 0 },
      uWind: { value: 0 },
      uAmbientTint: { value: new Color('#b8c2d4') },
      uRimIntensity: { value: 0.45 },
      uRimColor: { value: new Color('#ffb35c') },
    }),
    [baseTex, blinkTex, lookTex],
  )

  const targetTint = useMemo(() => new Color(), [])
  const targetRim = useMemo(() => new Color(), [])

  useFrame((state, delta) => {
    const mat = matRef.current
    if (!mat) return
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    const a = animRef.current
    const active = companionMode !== 'off'
    const reduced = companionMode === 'reduced'

    mat.uniforms.uTime.value = t

    // Shared environmental wind
    const wind = sampleEnvironmentalWind(t)
    mat.uniforms.uWind.value = active ? (reduced ? wind.forceX * 0.3 : wind.forceX) : 0

    // 1. Calm physiological owl breathing (~0.24 Hz, slower during daytime rest)
    const breathRate = solar.dayWeight > 0.6 ? 1.25 : 1.55
    mat.uniforms.uBreath.value = active ? Math.sin(t * breathRate) * (reduced ? 0.35 : 1.0) : 0

    // 2. Behavioral state by time of day:
    //    Daytime = relaxed/resting (longer peaceful eye-close pauses), Sunset/Night = alert & observant
    if (active) {
      const isDayRest = solar.dayWeight > 0.65 && solar.twilightWeight < 0.25

      // Natural intermittent blinking (or resting eyes closed during calm midday)
      if (!a.blinking && t >= a.nextBlinkAt) {
        a.blinking = true
        a.blinkProgress = 0
        if (isDayRest && Math.sin(t * 1.7) > 0.25) {
          a.dayRestUntil = t + 2.2 + (Math.sin(t * 3.1) * 0.5 + 0.5) * 1.8
        }
      }
      if (a.blinking) {
        if (t < a.dayRestUntil) {
          a.blinkProgress = MathUtils.lerp(a.blinkProgress, 1, dt * 8)
        } else {
          a.blinkProgress += dt * 4.8
          if (a.blinkProgress >= 2.0) {
            a.blinking = false
            a.blinkProgress = 0
            // Unpredictable natural interval (3.8s - 8.6s)
            a.nextBlinkAt = t + 3.8 + (Math.sin(t * 2.31 + 1.1) * 0.5 + 0.5) * 4.8
          }
        }
        const blinkVal = a.blinkProgress <= 1 ? a.blinkProgress : Math.max(0, 2.0 - a.blinkProgress)
        mat.uniforms.uBlink.value = blinkVal * blinkVal * (3 - 2 * blinkVal)
      } else {
        mat.uniforms.uBlink.value = 0
      }

      // Intermittent subtle head turn (remains still for 7-13s so visitor discovers it is alive!)
      if (!reduced) {
        const externalCue = lookCue > 0.5 && a.lookTarget === 0 && t > a.lookHoldUntil + 2.0
        if ((t >= a.nextLookAt || externalCue) && a.lookTarget === 0) {
          a.lookTarget = 1
          a.lookHoldUntil = t + (isDayRest ? 2.4 : 3.8)
        } else if (a.lookTarget === 1 && t >= a.lookHoldUntil) {
          a.lookTarget = 0
          const cooldown = isDayRest ? 12.0 : 7.5
          a.nextLookAt = t + cooldown + (Math.cos(t * 1.37) * 0.5 + 0.5) * 5.5
        }
        a.lookCurrent = MathUtils.lerp(a.lookCurrent, a.lookTarget, dt * 2.4)
        mat.uniforms.uLook.value = a.lookCurrent
      } else {
        mat.uniforms.uLook.value = 0
      }
    } else {
      mat.uniforms.uBlink.value = 0
      mat.uniforms.uLook.value = 0
    }

    // 3. Physical Tehran solar lighting + flickering lantern reflection from the left statue lantern
    if (solar.nightWeight > 0.6) {
      targetTint.set('#7384a6') // Cool moonlit shadow exposure (never crushed black)
      targetRim.set('#ffae4c') // Warm candlelit rim from adjacent lantern
    } else if (solar.twilightWeight > 0.35) {
      targetTint.set('#c4a488') // Golden-hour warm exposure
      targetRim.set('#ff9b3d')
    } else {
      targetTint.set('#cfd7e2') // Natural overcast/daylight gothic stone exposure
      targetRim.set('#ffe4b8')
    }

    ;(mat.uniforms.uAmbientTint.value as Color).lerp(targetTint, dt * 2.5)
    ;(mat.uniforms.uRimColor.value as Color).lerp(targetRim, dt * 2.5)

    const lanternFlicker = 0.86 + 0.14 * Math.sin(t * 6.8 + 1.1) + 0.06 * Math.sin(t * 13.7)
    mat.uniforms.uRimIntensity.value = (0.18 + solar.torchIntensity * 0.72) * lanternFlicker
  })

  return (
    <group position={owlPerchPos} rotation={[0, 0.08, 0]} name="castle-realistic-eagle-owl">
      {/* Dual-layer grounded contact + ambient shadow conforming to the stone balustrade */}
      <mesh position={[0.0, -0.45, -0.02]} rotation={[-Math.PI / 2.25, 0, 0]}>
        <planeGeometry args={[0.78, 0.42]} />
        <shaderMaterial
          vertexShader={OWL_VERT}
          fragmentShader={SHADOW_FRAG}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* Photorealistic Eurasian Eagle-Owl with anatomical breathing, blinking & subtle head turn */}
      <mesh>
        <planeGeometry args={[0.76, 1.01]} />
        <shaderMaterial
          ref={matRef}
          vertexShader={OWL_VERT}
          fragmentShader={OWL_FRAG}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}
