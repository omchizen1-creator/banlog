'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, Color, DoubleSide, MathUtils, ShaderMaterial } from 'three'
import { COLORS, GATE_ANIMATION_WINDOW } from '../scene.config'
import { useScrollStore } from '../../scroll/store'

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uOpen;
  uniform float uTension;
  uniform vec3 uEmerald;
  uniform vec3 uAmber;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    // Centered coordinates in [-1, 1], with pointed gothic arch silhouette
    vec2 uv = vUv * 2.0 - 1.0;
    float archX = abs(uv.x);
    float archTop = 1.0 - pow(archX, 1.8) * 1.15;
    float insideArch = smoothstep(archTop + 0.06, archTop - 0.08, uv.y) * smoothstep(-1.02, -0.88, uv.y);

    // Parting threshold: as uOpen goes 0 -> 1, the center splits open wide
    float split = smoothstep(uOpen * 0.92 - 0.08, uOpen * 0.92 + 0.16, archX);
    float seamGlow = exp(-abs(archX - uOpen * 0.92) * 18.0) * (0.45 + uTension * 1.35);

    // Swirling mystic energy & owl-eye rings
    float r = length(uv * vec2(1.15, 0.85));
    float angle = atan(uv.y, uv.x);
    float swirl = fbm(vec2(r * 3.2 - uTime * 0.45, angle * 2.0 + uTime * 0.25));
    float rings = sin(r * 16.0 - uTime * 2.4 + swirl * 3.5) * 0.5 + 0.5;

    // Arch rim aura
    float rim = exp(-abs(uv.y - archTop) * 14.0) * smoothstep(-0.95, 0.2, uv.y)
              + exp(-abs(archX - 0.88) * 16.0) * step(uv.y, archTop);

    vec3 baseCol = mix(uEmerald, uAmber, swirl * 0.55 + uOpen * 0.35);
    float veil = insideArch * split * (0.28 + swirl * 0.65 + rings * 0.22);
    float alpha = clamp(veil + rim * 0.55 + seamGlow * insideArch, 0.0, 1.0);

    // Fade out gently after camera passes completely through
    float energy = 1.4 + uTension * 1.8 + uOpen * 1.2;
    vec3 finalCol = baseCol * energy + uEmerald * seamGlow * 2.2;

    gl_FragColor = vec4(finalCol, alpha * (1.0 - smoothstep(0.92, 1.0, uOpen) * 0.55));
  }
`

/**
 * Volumetric shader portal veil at the Castle Gate (pure shader/light — no primitive architecture).
 * Pulses with nervous tension as the viewer approaches, then parts open as the gate unlocks.
 */
export function PortalGate() {
  const matRef = useRef<ShaderMaterial>(null)

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpen: { value: 0 },
      uTension: { value: 0 },
      uEmerald: { value: new Color(COLORS.emerald) },
      uAmber: { value: new Color(COLORS.amber) },
    }),
    [],
  )

  useFrame((state) => {
    if (!matRef.current) return
    const p = useScrollStore.getState().progress
    const [openStart, openEnd] = GATE_ANIMATION_WINDOW
    const open = MathUtils.smoothstep(p, openStart, openEnd)
    const tension = MathUtils.smoothstep(p, 0.05, openStart) * (1 - MathUtils.smoothstep(p, openEnd, openEnd + 0.14))

    matRef.current.uniforms.uTime.value = state.clock.elapsedTime
    matRef.current.uniforms.uOpen.value = open
    matRef.current.uniforms.uTension.value = tension
  })

  return (
    <mesh position={[0, 8.2, 2.2]} renderOrder={4}>
      <planeGeometry args={[14, 17, 1, 1]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={DoubleSide}
        blending={AdditiveBlending}
      />
    </mesh>
  )
}
