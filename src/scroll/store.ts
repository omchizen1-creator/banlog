import { create } from 'zustand'
import type Lenis from 'lenis'

/** `?p=0.42` pins the journey to a fixed progress (QA screenshots / art direction). */
function readOverride(): number | null {
  if (typeof window === 'undefined') return null
  const raw = new URLSearchParams(window.location.search).get('p')
  if (raw === null) return null
  const v = Number(raw)
  return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : null
}

type ScrollState = {
  /** 0 → 1 across the whole journey (raw; the camera applies its own damping) */
  progress: number
  /** pinned progress from `?p=` (ignores scroll when set) */
  override: number | null
  /** true once the loader has finished and the user may scroll */
  ready: boolean
  lenis: Lenis | null
  setProgress: (p: number) => void
  setReady: (r: boolean) => void
  setLenis: (l: Lenis | null) => void
  /** smooth-scroll to a journey position (0–1) */
  goTo: (p: number) => void
}

const initialOverride = readOverride()

export const useScrollStore = create<ScrollState>((set, get) => ({
  progress: initialOverride ?? 0,
  override: initialOverride,
  ready: false,
  lenis: null,
  setProgress: (progress) => {
    if (get().override !== null) return
    set({ progress })
  },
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

if (typeof window !== 'undefined') {
  ;(window as unknown as { __banlogSetP?: (p: number) => void }).__banlogSetP = (p: number) => {
    const clamped = Math.max(0, Math.min(1, p))
    useScrollStore.setState({ progress: clamped, override: clamped })
  }
}
