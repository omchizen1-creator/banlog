import { create } from 'zustand'
import type Lenis from 'lenis'

type ScrollState = {
  /** 0 → 1 across the whole journey (raw; the camera applies its own damping) */
  progress: number
  /** true once the loader has finished and the user may scroll */
  ready: boolean
  lenis: Lenis | null
  setProgress: (p: number) => void
  setReady: (r: boolean) => void
  setLenis: (l: Lenis | null) => void
  /** smooth-scroll to a journey position (0–1) */
  goTo: (p: number) => void
}

export const useScrollStore = create<ScrollState>((set, get) => ({
  progress: 0,
  ready: false,
  lenis: null,
  setProgress: (progress) => set({ progress }),
  setReady: (ready) => {
    set({ ready })
    const l = get().lenis
    if (l) {
      if (ready) l.start()
      else l.stop()
    }
  },
  setLenis: (lenis) => set({ lenis }),
  goTo: (p) => {
    const max = document.documentElement.scrollHeight - window.innerHeight
    const y = Math.max(0, Math.min(1, p)) * max
    const l = get().lenis
    if (l) l.scrollTo(y, { duration: 3.2, easing: (t) => 1 - Math.pow(1 - t, 4) })
    else window.scrollTo({ top: y, behavior: 'smooth' })
  },
}))
