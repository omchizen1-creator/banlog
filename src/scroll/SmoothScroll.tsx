'use client'

import { useEffect, type ReactNode } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useScrollStore, type DockTheme } from './store'

/**
 * Lenis drives inertia; GSAP's ticker drives Lenis; ScrollTrigger maps:
 * 1. `#hero-runway` (0 → 1) to the 3D Owl Sanctuary camera & door
 * 2. The Universe Shift boundary (exit of `#hero-runway` → entrance of `#universe-editorial`)
 * 3. IntersectionObserver tracks `[data-universe-theme]` bands to adapt the Bottom Dock live
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let lenis: Lenis | null = null
    let tick: ((time: number) => void) | null = null

    if (!reduced) {
      lenis = new Lenis({ lerp: 0.075, wheelMultiplier: 0.85, touchMultiplier: 1.35, smoothWheel: true })
      lenis.on('scroll', ScrollTrigger.update)
      tick = (time) => lenis!.raf(time * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
      useScrollStore.getState().setLenis(lenis)
      if (!useScrollStore.getState().ready) lenis.stop()
    }

    // 1. Hero 3D runway progress (0 -> 1)
    const heroTrigger = ScrollTrigger.create({
      trigger: '#hero-runway',
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => useScrollStore.getState().setProgress(self.progress),
    })

    // 2. Universe Shift 3D perspective transition (Hero Dark WebGL -> Light Editorial Paper)
    const shiftTrigger = ScrollTrigger.create({
      trigger: '#universe-editorial',
      start: 'top bottom',
      end: 'top 15%',
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress
        useScrollStore.getState().setShiftProgress(p)
        const canvasWrap = document.getElementById('sanctuary-canvas-wrap')
        const hudWrap = document.getElementById('sanctuary-hud')
        const editorial = document.getElementById('universe-editorial')

        if (canvasWrap) {
          const scale = 1 - p * 0.1
          const rotX = p * -5
          canvasWrap.style.transform = `perspective(1400px) rotateX(${rotX}deg) scale(${scale})`
          canvasWrap.style.opacity = String(Math.max(0, 1 - p * 1.15))
          canvasWrap.style.visibility = p > 0.96 ? 'hidden' : 'visible'
        }
        if (hudWrap) {
          hudWrap.style.opacity = String(Math.max(0, 1 - p * 1.6))
          hudWrap.style.pointerEvents = p > 0.35 ? 'none' : ''
        }
        if (editorial && !reduced) {
          const inv = 1 - p
          editorial.style.transform = `perspective(1400px) rotateX(${inv * 5.5}deg) scale(${0.95 + p * 0.05})`
          editorial.style.borderTopLeftRadius = `${Math.round(inv * 36)}px`
          editorial.style.borderTopRightRadius = `${Math.round(inv * 36)}px`
        }
      },
    })

    // 3. Adaptive Bottom Dock theme & active section observer
    const bands = Array.from(document.querySelectorAll<HTMLElement>('[data-universe-theme]'))
    const io = new IntersectionObserver(
      (entries) => {
        // Pick the band with largest visible intersection ratio
        let best: IntersectionObserverEntry | null = null
        for (const e of entries) {
          if (e.isIntersecting && (!best || e.intersectionRatio > best.intersectionRatio)) {
            best = e
          }
        }
        if (!best) return
        const el = best.target as HTMLElement
        const theme = (el.dataset.universeTheme as DockTheme) || 'dark'
        const label = el.dataset.sectionLabel || 'بان‌لاگ'
        const eyebrow = el.dataset.sectionEyebrow || ''
        useScrollStore.getState().setDockTheme(theme)
        useScrollStore.getState().setActiveSection({ id: el.id || 'section', label, eyebrow })
      },
      { threshold: [0.15, 0.35, 0.55, 0.75], rootMargin: '-15% 0px -25% 0px' },
    )
    bands.forEach((b) => io.observe(b))

    return () => {
      io.disconnect()
      heroTrigger.kill()
      shiftTrigger.kill()
      if (tick) gsap.ticker.remove(tick)
      lenis?.destroy()
      useScrollStore.getState().setLenis(null)
    }
  }, [])

  return <>{children}</>
}
