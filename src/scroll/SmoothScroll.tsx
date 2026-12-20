'use client'

import { useEffect, type ReactNode } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useScrollStore } from './store'

/**
 * Lenis drives inertia; GSAP's ticker drives Lenis; ScrollTrigger maps the
 * #scroll-track to a single 0–1 journey progress consumed by the camera + HUD.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let lenis: Lenis | null = null
    let tick: ((time: number) => void) | null = null

    if (!reduced) {
      lenis = new Lenis({ lerp: 0.07, wheelMultiplier: 0.75, touchMultiplier: 1.35, smoothWheel: true })
      lenis.on('scroll', ScrollTrigger.update)
      tick = (time) => lenis!.raf(time * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
      useScrollStore.getState().setLenis(lenis)
      if (!useScrollStore.getState().ready) lenis.stop()
    }

    const st = ScrollTrigger.create({
      trigger: '#scroll-track',
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => useScrollStore.getState().setProgress(self.progress),
    })

    return () => {
      st.kill()
      if (tick) gsap.ticker.remove(tick)
      lenis?.destroy()
      useScrollStore.getState().setLenis(null)
    }
  }, [])

  return <>{children}</>
}
