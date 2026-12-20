'use client'

import { useEffect, type ReactNode } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useScrollStore, type DockTheme } from './store'

/**
 * Exact 1:1 Suho.studio Scroll Architecture:
 * - Zero visible scrollbar (`scrollbar-width: none` / `::-webkit-scrollbar { display: none }`)
 * - Continuous silky Lenis inertia scroll synced to GSAP ScrollTrigger
 * - `#hero-runway` drives 0→1 3D Owl Sanctuary door walk
 * - Universe Shift exits the 3D hero into black while `#about` rises from below (`15_universe_shift_entry.png`)
 * - Preemptive dock-theme observer switches `dark` / `light` / `accent-coral` / `accent-gold` / `hidden`
 *   right as each section crosses behind the bottom dock!
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let lenis: Lenis | null = null
    let tick: ((time: number) => void) | null = null

    if (!reduced) {
      lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 0.9, touchMultiplier: 1.35, smoothWheel: true })
      lenis.on('scroll', ScrollTrigger.update)
      tick = (time) => lenis!.raf(time * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
      useScrollStore.getState().setLenis(lenis)
      if (!useScrollStore.getState().ready) lenis.stop()
    }

    // 1. 3D Owl Sanctuary Hero runway (0 → 1)
    const heroTrigger = ScrollTrigger.create({
      trigger: '#hero-runway',
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => useScrollStore.getState().setProgress(self.progress),
    })

    // 2. Door Exit → Cream `#about` Universe Shift (`15_universe_shift_entry.png`)
    const shiftTrigger = ScrollTrigger.create({
      trigger: '#about',
      start: 'top bottom',
      end: 'top 25%',
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress
        useScrollStore.getState().setShiftProgress(p)
        const canvasWrap = document.getElementById('sanctuary-canvas-wrap')
        const hudWrap = document.getElementById('sanctuary-hud')

        if (canvasWrap) {
          canvasWrap.style.opacity = String(Math.max(0, 1 - p * 1.35))
          canvasWrap.style.transform = `scale(${1 + p * 0.06})`
          canvasWrap.style.visibility = p > 0.92 ? 'hidden' : 'visible'
        }
        if (hudWrap) {
          hudWrap.style.opacity = String(Math.max(0, 1 - p * 1.6))
          hudWrap.style.filter = `blur(${p * 10}px)`
          hudWrap.style.pointerEvents = p > 0.35 ? 'none' : ''
        }
      },
    })

    // 3. Preemptive Dock Theme Observer triggered right at the bottom dock band (bottom 12% of viewport)
    const bands = Array.from(document.querySelectorAll<HTMLElement>('[data-universe-theme]'))
    const updateDockAtBottom = () => {
      const dockY = window.innerHeight - 48
      for (let i = bands.length - 1; i >= 0; i--) {
        const el = bands[i]
        const r = el.getBoundingClientRect()
        if (r.top <= dockY && r.bottom >= dockY) {
          const theme = (el.dataset.universeTheme as DockTheme) || 'dark'
          const label = el.dataset.sectionLabel || 'بان‌لاگ'
          useScrollStore.getState().setDockTheme(theme)
          useScrollStore.getState().setActiveSection({ id: el.id || 'section', label })
          break
        }
      }
    }

    const onScroll = () => updateDockAtBottom()
    window.addEventListener('scroll', onScroll, { passive: true })
    updateDockAtBottom()

    return () => {
      window.removeEventListener('scroll', onScroll)
      heroTrigger.kill()
      shiftTrigger.kill()
      if (tick) gsap.ticker.remove(tick)
      lenis?.destroy()
      useScrollStore.getState().setLenis(null)
    }
  }, [])

  return <>{children}</>
}
