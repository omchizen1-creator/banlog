'use client'

import { useEffect, useRef, useState } from 'react'
import { useProgress } from '@react-three/drei'
import { useScrollStore } from '../scroll/store'

const MIN_SHOW_MS = 250

const VORTEX_VERT = /* glsl */ `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`

const VORTEX_FRAG = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform vec2 uRes;
  uniform float uProgress;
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
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
    float r = length(p);
    float angle = atan(p.y, p.x);

    // Swirling electric vortex coordinates
    float swirl = angle + 4.2 / (r + 0.24) - uTime * (1.2 + uProgress * 0.8);
    float arms = sin(swirl * 3.0) * 0.5 + 0.5;
    float n = fbm(vec2(cos(swirl) * 2.2, sin(swirl) * 2.2) + r * 3.2 - uTime * 0.4);

    // Electric plasma filaments
    float ring = exp(-pow((r - 0.22 - uProgress * 0.04) * 5.2, 2.0));
    float filaments = pow(clamp(arms * n * 1.45, 0.0, 1.0), 2.2) * smoothstep(0.95, 0.1, r);

    // Deep pitch-black core with luminous rim
    float hole = smoothstep(0.06, 0.2, r);
    vec3 emerald = vec3(0.18, 1.0, 0.69);
    vec3 cyan = vec3(0.12, 0.78, 0.95);
    vec3 amber = vec3(1.0, 0.7, 0.36);

    vec3 col = vec3(0.008, 0.016, 0.031); // #020408
    col += mix(emerald, cyan, n) * filaments * 1.25 * hole;
    col += mix(emerald, amber, 0.25 + 0.25 * sin(uTime * 1.5)) * ring * (0.45 + 0.55 * n);
    col *= smoothstep(1.15, 0.25, r);

    gl_FragColor = vec4(col, 1.0);
  }
`

function compileShader(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)
  if (!s) return null
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s)
    return null
  }
  return s
}

/**
 * Suho-style pitch-black WebGL fragment-shader electric vortex portal loader
 * with tabular % counter, animated Owl emblem, and safe non-blocking timeout.
 */
export function Loader() {
  const { progress, active, total } = useProgress()
  const [holdLoader, setHoldLoader] = useState(false)
  const [skipInstant, setSkipInstant] = useState(false)
  const [phase, setPhase] = useState<'loading' | 'opening' | 'done'>('loading')
  const [display, setDisplay] = useState(0)
  const shown = useRef(0)
  const mountedAt = useRef(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    mountedAt.current = Date.now()
    const qs = new URLSearchParams(window.location.search)
    const hold = qs.has('loader')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let visited = false
    try {
      visited = window.sessionStorage.getItem('banlog-visited-castle') === '1'
    } catch {
      visited = false
    }
    const skip = (qs.has('p') || qs.get('mode') === 'direct' || reduced || visited) && !hold
    if (hold) {
      shown.current = 64
      queueMicrotask(() => {
        setHoldLoader(true)
        setDisplay(64)
      })
    } else if (skip) {
      useScrollStore.getState().setReady(true)
      queueMicrotask(() => {
        setSkipInstant(true)
        setPhase('done')
      })
    }
  }, [])

  // Real WebGL fragment-shader vortex
  useEffect(() => {
    if (phase === 'done') return
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false })
    if (!gl) return

    const vs = compileShader(gl, gl.VERTEX_SHADER, VORTEX_VERT)
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, VORTEX_FRAG)
    if (!vs || !fs) return

    const prog = gl.createProgram()
    if (!prog) return
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)

    const loc = gl.getAttribLocation(prog, 'aPos')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const uTime = gl.getUniformLocation(prog, 'uTime')
    const uRes = gl.getUniformLocation(prog, 'uRes')
    const uProg = gl.getUniformLocation(prog, 'uProgress')

    let raf = 0
    const start = performance.now()

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr))
      canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr))
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    resize()
    window.addEventListener('resize', resize)

    const draw = (now: number) => {
      gl.uniform1f(uTime, (now - start) * 0.001)
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uProg, shown.current / 100)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [phase])

  // Smooth tabular percentage counter
  useEffect(() => {
    if (phase === 'done' || holdLoader) return
    let raf = 0
    const loop = () => {
      const target = !active && total === 0 ? 100 : progress
      shown.current += (target - shown.current) * 0.1
      if (target >= 99 && shown.current > 98.5) shown.current = 100
      setDisplay(Math.round(shown.current))
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [progress, active, total, phase, holdLoader])

  // Hard fallback timeout so the loader NEVER traps the visitor
  useEffect(() => {
    if (holdLoader || skipInstant) return
    const hardStop = setTimeout(() => {
      setPhase((prev) => (prev === 'loading' ? 'opening' : prev))
    }, 5000)
    return () => clearTimeout(hardStop)
  }, [holdLoader, skipInstant])

  useEffect(() => {
    if (phase !== 'loading' || holdLoader) return
    const finished = !active && (progress >= 100 || total === 0)
    if (!finished) return
    const wait = Math.max(0, MIN_SHOW_MS - (Date.now() - mountedAt.current))
    const t1 = setTimeout(() => setPhase('opening'), wait)
    return () => clearTimeout(t1)
  }, [active, progress, total, phase, holdLoader])

  useEffect(() => {
    if (phase !== 'opening') return
    const t2 = setTimeout(() => {
      setPhase('done')
      useScrollStore.getState().setReady(true)
    }, 1150)
    return () => clearTimeout(t2)
  }, [phase])

  if (phase === 'done') return null
  const dash = 640
  const drawn = phase === 'opening' ? 1 : Math.min(1, display / 100)
  const padded = String(display).padStart(3, '0')

  return (
    <div
      className={`loader ${phase === 'opening' ? 'loader--opening' : ''}`}
      data-phase={phase}
      role="progressbar"
      aria-label="ورود به تالار جغد بان‌لاگ"
      aria-valuenow={display}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <canvas ref={canvasRef} className="loader__vortex" aria-hidden />
      <div className="loader__door loader__door--right" />
      <div className="loader__door loader__door--left" />

      <div className="loader__center">
        <svg className="loader__emblem" viewBox="0 0 200 200" role="img" aria-label="نشان جغد بان‌لاگ">
          <path
            d="M100 22 C 60 22 38 52 38 92 C 38 140 70 176 100 182 C 130 176 162 140 162 92 C 162 52 140 22 100 22 Z
               M62 36 L 78 60 M138 36 L 122 60
               M62 94 a 15 15 0 1 0 30 0 a 15 15 0 1 0 -30 0
               M108 94 a 15 15 0 1 0 30 0 a 15 15 0 1 0 -30 0
               M100 108 L 93 124 L 100 132 L 107 124 Z
               M72 152 C 86 142 114 142 128 152"
            fill="none"
            stroke="url(#emerald)"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeDasharray={dash}
            strokeDashoffset={dash * (1 - drawn)}
          />
          <defs>
            <linearGradient id="emerald" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#2dffb0" />
              <stop offset="1" stopColor="#ffb35c" />
            </linearGradient>
          </defs>
        </svg>
        <p className="loader__title">بان‌لاگ</p>
        <p className="loader__status">
          {phase === 'opening' ? 'تالار جغد گشوده می‌شود…' : 'در حال بیدار کردن دروازهٔ جغد'}
        </p>
      </div>

      <div className="loader__counter" dir="ltr" aria-hidden>
        <span>{padded}%</span>
        <span className="loader__counter-label">SANCTUARY VORTEX</span>
      </div>
    </div>
  )
}
