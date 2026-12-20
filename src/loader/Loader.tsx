'use client'

import { useEffect, useRef, useState } from 'react'
import { useProgress } from '@react-three/drei'
import { useScrollStore } from '../scroll/store'

const MIN_SHOW_MS = 1350

/**
 * Suho-inspired luminous portal vortex loader with BANLOG's owl emblem:
 * - Pitch-black canvas with swirling emerald & amber vortex particles
 * - Tabular Persian percentage counter in the corner
 * - Smooth portal gate split that unlocks scroll cleanly (zero lock bug)
 */
export function Loader() {
  const { progress, active, total } = useProgress()
  const [phase, setPhase] = useState<'loading' | 'opening' | 'done'>('loading')
  const mountedAt = useRef(0)
  const shown = useRef(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    mountedAt.current = Date.now()
  }, [])

  // Animated luminous vortex canvas (lightweight 2D, no WebGL context contention)
  useEffect(() => {
    if (phase === 'done') return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr)
      canvas.height = Math.floor(window.innerHeight * dpr)
    }
    resize()
    window.addEventListener('resize', resize)

    const particles = Array.from({ length: 140 }, (_, i) => ({
      angle: (i / 140) * Math.PI * 2 * 3,
      radius: 40 + ((i * 73) % 320),
      speed: 0.004 + ((i * 19) % 10) * 0.0009,
      size: 1 + ((i * 13) % 3) * 0.65,
      emerald: i % 3 !== 0,
    }))

    const draw = (now: number) => {
      const w = canvas.width
      const h = canvas.height
      const cx = w / 2
      const cy = h / 2
      const t = now * 0.001

      ctx.fillStyle = 'rgba(2, 4, 8, 0.22)'
      ctx.fillRect(0, 0, w, h)

      // Ambient portal radial aura
      const grad = ctx.createRadialGradient(cx, cy, 12 * dpr, cx, cy, Math.min(w, h) * 0.42)
      grad.addColorStop(0, 'rgba(45, 255, 176, 0.22)')
      grad.addColorStop(0.45, 'rgba(15, 122, 85, 0.11)')
      grad.addColorStop(0.75, 'rgba(255, 179, 92, 0.05)')
      grad.addColorStop(1, 'rgba(2, 4, 8, 0)')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, w, h)

      // Swirling vortex rings + particles
      for (const p of particles) {
        p.angle += p.speed * (phase === 'opening' ? 3.2 : 1)
        const r = (p.radius + Math.sin(t * 1.4 + p.angle) * 14) * dpr
        const x = cx + Math.cos(p.angle) * r
        const y = cy + Math.sin(p.angle) * r * 0.86
        ctx.beginPath()
        ctx.arc(x, y, p.size * dpr, 0, Math.PI * 2)
        ctx.fillStyle = p.emerald ? 'rgba(45, 255, 176, 0.72)' : 'rgba(255, 179, 92, 0.62)'
        ctx.fill()
      }

      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [phase])

  // Smooth the displayed percentage so it never jumps backwards
  useEffect(() => {
    if (phase === 'done') return
    let raf = 0
    const target = !active && total === 0 ? 100 : progress
    const loop = () => {
      shown.current = Math.max(shown.current, shown.current + (target - shown.current) * 0.1)
      if (target >= 99 && shown.current > 98.5) shown.current = 100
      setDisplay(Math.round(shown.current))
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [progress, active, total, phase])

  // Hard fallback timeout so the loader NEVER traps the visitor even if a remote asset stalls
  useEffect(() => {
    const hardStop = setTimeout(() => {
      setPhase((prev) => (prev === 'loading' ? 'opening' : prev))
    }, 5500)
    return () => clearTimeout(hardStop)
  }, [])

  useEffect(() => {
    if (phase !== 'loading') return
    const finished = !active && (progress >= 100 || total === 0)
    if (!finished) return
    const wait = Math.max(0, MIN_SHOW_MS - (Date.now() - mountedAt.current))
    const t1 = setTimeout(() => setPhase('opening'), wait)
    return () => clearTimeout(t1)
  }, [active, progress, total, phase])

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
      aria-label="ورود به قلعه بان‌لاگ"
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
               M64 40 L 78 62 M136 40 L 122 62
               M74 96 a 18 18 0 1 0 36 0 a 18 18 0 1 0 -36 0
               M90 96 a 18 18 0 1 0 36 0 a 18 18 0 1 0 -36 0
               M100 112 L 94 126 L 100 132 L 106 126 Z
               M70 150 C 86 140 114 140 130 150"
            fill="none"
            stroke="url(#emerald)"
            strokeWidth="2.4"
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
          {phase === 'opening' ? 'دروازه گشوده می‌شود…' : 'در حال بیدار کردن دروازهٔ جغد'}
        </p>
      </div>

      <div className="loader__counter" dir="ltr" aria-hidden>
        <span>{padded}%</span>
        <span className="loader__counter-label">PORTAL INTRO SEQUENCE</span>
      </div>
    </div>
  )
}
