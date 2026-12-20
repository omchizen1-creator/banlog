'use client'

import { useEffect, useRef, useState } from 'react'
import { useProgress } from '@react-three/drei'
import { useScrollStore } from '../scroll/store'

const MIN_SHOW_MS = 1600

/** Owl-emblem loader: the emblem is "drawn" by load progress, then the gate opens. */
export function Loader() {
  const { progress, active, total } = useProgress()
  const [phase, setPhase] = useState<'loading' | 'opening' | 'done'>('loading')
  const mountedAt = useRef(0)
  const shown = useRef(0)
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    mountedAt.current = Date.now()
  }, [])

  // Smooth the displayed percentage so it never jumps backwards
  useEffect(() => {
    let raf = 0
    const loop = () => {
      shown.current = Math.max(shown.current, shown.current + (progress - shown.current) * 0.08)
      setDisplay(Math.round(shown.current))
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [progress])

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
    }, 1400)
    return () => clearTimeout(t2)
  }, [phase])

  if (phase === 'done') return null
  const dash = 640
  const drawn = phase === 'opening' ? 1 : Math.min(1, display / 100)

  return (
    <div className={`loader ${phase === 'opening' ? 'loader--opening' : ''}`} aria-live="polite">
      <div className="loader__door loader__door--right" />
      <div className="loader__door loader__door--left" />
      <div className="loader__center">
        <svg className="loader__emblem" viewBox="0 0 200 200" role="img" aria-label="BANLOG">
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
        <p className="loader__status">{phase === 'opening' ? 'دروازه گشوده می‌شود…' : `در حال بیدار کردن قلعه — ${display.toLocaleString('fa-IR')}٪`}</p>
      </div>
    </div>
  )
}
