'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import { Observer } from 'gsap/Observer'
import { SCENE_META, useScrollStore } from '../../scroll/store'

const HERO_STOPS = [0.02, 0.44, 0.72] // wide -> stairs -> golden owl door opening

/**
 * Zero-Scrollbar Full-Viewport Cinematic Stage Engine (`100dvh`, `overflow: hidden`):
 * Uses GSAP Observer (wheel + touch swipe + keyboard ↑/↓) to drive 7 distinct,
 * non-repetitive full-screen cinematic transitions between all 8 BANLOG worlds.
 */
export function StageViewportEngine({ children }: { children: ReactNode }) {
  const activeScene = useScrollStore((s) => s.activeScene)
  const lockRef = useRef(false)
  const sceneRefs = useRef<(HTMLDivElement | null)[]>([])

  // Animate progress smoothly inside Scene 0 (3D Owl Sanctuary)
  const animateHeroTo = (targetP: number, onDone?: () => void) => {
    const proxy = { p: useScrollStore.getState().progress }
    gsap.to(proxy, {
      p: targetP,
      duration: 1.05,
      ease: 'power3.inOut',
      onUpdate: () => useScrollStore.getState().setProgress(proxy.p),
      onComplete: onDone,
    })
  }

  useEffect(() => {
    gsap.registerPlugin(Observer)

    const stepForward = () => {
      if (lockRef.current) return
      const st = useScrollStore.getState()
      if (!st.ready || st.drawerOpen) return

      // Inside Scene 0 (3D Owl Sanctuary): advance through wide -> stairs -> opening door -> enter Scene 1
      if (st.activeScene === 0 && st.heroStep < HERO_STOPS.length - 1) {
        lockRef.current = true
        const nextStep = st.heroStep + 1
        st.setHeroStep(nextStep)
        animateHeroTo(HERO_STOPS[nextStep], () => {
          lockRef.current = false
        })
        return
      }

      // Inside Scene 3 (Selected Work): glide horizontally across the 3 featured works
      if (st.activeScene === 3 && st.workSlide < 2) {
        lockRef.current = true
        st.setWorkSlide(st.workSlide + 1)
        setTimeout(() => {
          lockRef.current = false
        }, 650)
        return
      }

      if (st.activeScene < SCENE_META.length - 1) {
        lockRef.current = true
        st.goToScene(st.activeScene + 1)
        setTimeout(() => {
          lockRef.current = false
        }, 880)
      }
    }

    const stepBackward = () => {
      if (lockRef.current) return
      const st = useScrollStore.getState()
      if (!st.ready || st.drawerOpen) return

      if (st.activeScene === 0 && st.heroStep > 0) {
        lockRef.current = true
        const prevStep = st.heroStep - 1
        st.setHeroStep(prevStep)
        animateHeroTo(HERO_STOPS[prevStep], () => {
          lockRef.current = false
        })
        return
      }

      if (st.activeScene === 3 && st.workSlide > 0) {
        lockRef.current = true
        st.setWorkSlide(st.workSlide - 1)
        setTimeout(() => {
          lockRef.current = false
        }, 650)
        return
      }

      if (st.activeScene > 0) {
        lockRef.current = true
        st.goToScene(st.activeScene - 1)
        setTimeout(() => {
          lockRef.current = false
        }, 880)
      }
    }

    const obs = Observer.create({
      target: window,
      type: 'wheel,touch',
      wheelSpeed: 1,
      tolerance: 18,
      preventDefault: true,
      onDown: stepForward,
      onUp: stepBackward,
    })

    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault()
        stepForward()
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault()
        stepBackward()
      }
    }
    window.addEventListener('keydown', onKey)

    return () => {
      obs.kill()
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  // Keep sceneRefs available for future GSAP timelines
  void sceneRefs

  return (
    <div className="stage-root" data-active-scene={activeScene}>
      {children}

      {/* Minimal Scene Progress Rail (replaces native browser scrollbar) */}
      <div className="stage-dots" aria-label="پیشرفت صحنه‌ها">
        {SCENE_META.map((m, idx) => (
          <button
            key={m.id}
            type="button"
            className={`stage-dot ${activeScene === idx ? 'stage-dot--active' : ''}`}
            onClick={() => useScrollStore.getState().goToScene(idx)}
            aria-label={m.label}
            title={m.label}
          />
        ))}
      </div>
    </div>
  )
}
