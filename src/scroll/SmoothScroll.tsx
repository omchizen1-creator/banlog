'use client'

import { useEffect, type ReactNode } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useScrollStore, type DockTheme } from './store'

/**
 * Exact 1:1 Suho.studio Post-Door Smooth Scroll & Universe Shift Engine:
 * - Zero visible scrollbar (`scrollbar-width: none` in CSS) + Lenis smooth inertia
 * - Hero Door -> #about cream sheet rise (pauses WebGL past shift)
 * - #about -> detaches into rounded counterclockwise-tilted (-4.5°) cream card over #000 (dock hides)
 * - "در تحریریه." -> dark #06070c cover flooded by diagonal cream wipe inverting text dark->light
 * - #shorts -> rises over dark #01040b, then exits as 3D perspective rotateY tilted card over #000
 * - Per-section adaptive dock themes: dark / light / coral / gold / silver / hidden
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let lenis: Lenis | null = null
    let tick: ((time: number) => void) | null = null

    if (!reduced) {
      lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 0.85, touchMultiplier: 1.35, smoothWheel: true })
      lenis.on('scroll', ScrollTrigger.update)
      tick = (time) => lenis!.raf(time * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
      useScrollStore.getState().setLenis(lenis)
      if (!useScrollStore.getState().ready) lenis.stop()
    }

    const triggers: ScrollTrigger[] = []

    // 1. Hero 3D Sanctuary runway (0 -> 1)
    triggers.push(
      ScrollTrigger.create({
        trigger: '#hero-runway',
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => useScrollStore.getState().setProgress(self.progress),
      }),
    )

    // 2. Door Outro -> #about Grainy Cream sheet rise (03b_door_to_about_rise.png)
    triggers.push(
      ScrollTrigger.create({
        trigger: '#about-runway',
        start: 'top bottom',
        end: 'top top',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress
          useScrollStore.getState().setShiftProgress(p)
          const canvasWrap = document.getElementById('sanctuary-canvas-wrap')
          const hudWrap = document.getElementById('sanctuary-hud')
          if (canvasWrap) {
            canvasWrap.style.opacity = String(Math.max(0, 1 - p * 1.3))
            canvasWrap.style.visibility = p > 0.96 ? 'hidden' : 'visible'
          }
          if (hudWrap) {
            hudWrap.style.transform = `translate3d(0, ${-p * 42}px, 0)`
            hudWrap.style.opacity = String(Math.max(0, 1 - p * 1.4))
          }
        },
      }),
    )

    // 3. #about Universe Shift: Full-bleed cream -> rounded tilted (-4.5°) card over #000 (04b_about_tilt_out_card.png)
    const aboutCard = document.getElementById('about-card')
    const aboutRunway = document.getElementById('about-runway')
    if (aboutCard && aboutRunway && !reduced) {
      triggers.push(
        ScrollTrigger.create({
          trigger: aboutRunway,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.45,
          onUpdate: (self) => {
            const p = self.progress
            // Entry settle (0 -> 0.25): slight blur to crisp
            const enterT = Math.min(1, p / 0.22)
            // Exit tilt-out (0.58 -> 1.0): detach into rounded card tilted counterclockwise
            const exitT = Math.max(0, Math.min(1, (p - 0.56) / 0.44))
            const scale = 1 - exitT * 0.36
            const rot = -exitT * 5.2
            const radius = exitT * 26
            const yShift = -exitT * 8

            aboutCard.style.transform = `scale(${scale}) rotate(${rot}deg) translateY(${yShift}%)`
            aboutCard.style.borderRadius = `${radius}px`
            aboutCard.style.opacity = String(1 - Math.max(0, (exitT - 0.65) / 0.35))
            aboutCard.style.filter = enterT < 1 ? `blur(${(1 - enterT) * 5}px)` : 'none'

            // Reveal the 5 inline video pills sequentially during 0.08 -> 0.36
            aboutCard.querySelectorAll<HTMLElement>('.s-about__pill').forEach((pill, i) => {
              const pt = Math.max(0, Math.min(1, (p - (0.04 + i * 0.045)) / 0.14))
              pill.style.opacity = String(pt)
              pill.style.transform = `scale(${0.82 + pt * 0.18})`
            })

            // Hide dock cleanly during the tilted-card transition
            if (exitT > 0.22 && exitT < 0.96) {
              useScrollStore.getState().setDockTheme('hidden')
            } else if (p > 0.05 && exitT <= 0.22) {
              useScrollStore.getState().setDockTheme('light')
              useScrollStore.getState().setActiveSection({ id: 'about', label: 'درباره' })
            }
          },
        }),
      )
    }

    // 4. "در تحریریه." Diagonal Cream Wipe Cover (05a_on_clock_dark_diag_wipe.png -> 05_work_cover_030.png)
    const onClock = document.getElementById('on-clock')
    const creamWipe = document.getElementById('on-clock-wipe')
    if (onClock && creamWipe && !reduced) {
      triggers.push(
        ScrollTrigger.create({
          trigger: onClock,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.4,
          onUpdate: (self) => {
            const p = self.progress
            // Sweep diagonal polygon from bottom-left corner up across the entire screen
            const sweep = Math.min(1, Math.max(0, (p - 0.1) / 0.72))
            const xEnd = sweep * 220
            const yTop = 100 - sweep * 220
            creamWipe.style.clipPath = `polygon(0% 100%, ${xEnd}% 100%, 0% ${yTop}%)`

            if (sweep < 0.42) {
              useScrollStore.getState().setDockTheme('dark')
            } else {
              useScrollStore.getState().setDockTheme('light')
            }
            useScrollStore.getState().setActiveSection({ id: 'on-clock', label: 'برگزیده‌ها' })
          },
        }),
      )
    }

    // 5. #shorts 3D Perspective Tilt-Away Exit (08b_shorts_3d_tilt_away.png)
    const shortsRunway = document.getElementById('shorts-runway')
    const shortsCard = document.getElementById('shorts-card')
    if (shortsRunway && shortsCard && !reduced) {
      triggers.push(
        ScrollTrigger.create({
          trigger: shortsRunway,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.45,
          onUpdate: (self) => {
            const p = self.progress
            const exitT = Math.max(0, Math.min(1, (p - 0.48) / 0.52))
            const scale = 1 - exitT * 0.36
            const rotY = -exitT * 22
            const rotX = exitT * 4
            const radius = exitT * 22
            shortsCard.style.transform = `perspective(1400px) rotateY(${rotY}deg) rotateX(${rotX}deg) scale(${scale})`
            shortsCard.style.borderRadius = `${radius}px`
            shortsCard.style.opacity = String(1 - Math.max(0, (exitT - 0.68) / 0.32))

            if (exitT > 0.2 && exitT < 0.96) {
              useScrollStore.getState().setDockTheme('hidden')
            } else if (p > 0.05 && exitT <= 0.2) {
              useScrollStore.getState().setDockTheme('light')
              useScrollStore.getState().setActiveSection({ id: 'shorts', label: 'ریلز' })
            }
          },
        }),
      )
    }

    // 6. Adaptive Dock Theme & Label Observer for non-scrubbed bands
    const scrubControlledIds = new Set(['about-runway', 'on-clock', 'shorts-runway'])
    const bands = Array.from(document.querySelectorAll<HTMLElement>('[data-universe-theme]')).filter(
      (el) => !scrubControlledIds.has(el.id),
    )
    const io = new IntersectionObserver(
      (entries) => {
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
        useScrollStore.getState().setDockTheme(theme)
        useScrollStore.getState().setActiveSection({ id: el.id || 'section', label })
      },
      { threshold: [0.25, 0.5, 0.75] },
    )
    bands.forEach((b) => io.observe(b))

    return () => {
      io.disconnect()
      triggers.forEach((t) => t.kill())
      if (tick) gsap.ticker.remove(tick)
      lenis?.destroy()
      useScrollStore.getState().setLenis(null)
    }
  }, [])

  return <>{children}</>
}
