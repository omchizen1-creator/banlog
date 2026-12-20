import { create } from 'zustand'
import type Lenis from 'lenis'

export type DockTheme = 'dark' | 'light' | 'accent-coral' | 'accent-gold' | 'hidden'

export type ActiveSection = {
  id: string
  label: string
}

export type WipePhase = 'idle' | 'in' | 'out'

function readOverride(): number | null {
  if (typeof window === 'undefined') return null
  const raw = new URLSearchParams(window.location.search).get('p')
  if (raw === null) return null
  const v = Number(raw)
  return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : null
}

type ScrollState = {
  /** 0 → 1 across the 3D Owl Sanctuary hero runway */
  progress: number
  /** 0 → 1 Universe Shift handoff out of the 3D hero (auto-pauses WebGL past 0.95) */
  shiftProgress: number
  override: number | null
  ready: boolean
  lenis: Lenis | null
  dockTheme: DockTheme
  activeSection: ActiveSection
  drawerOpen: boolean
  wipePhase: WipePhase

  setProgress: (p: number) => void
  setShiftProgress: (s: number) => void
  setReady: (r: boolean) => void
  setLenis: (l: Lenis | null) => void
  setDockTheme: (t: DockTheme) => void
  setActiveSection: (s: ActiveSection) => void
  setDrawerOpen: (open: boolean) => void
  toggleDrawer: () => void
  goTo: (p: number) => void
  navigateToSection: (selector: string, opts?: { wipe?: boolean }) => void
  triggerWipe: (onMidpoint?: () => void) => void
}

const initialOverride = readOverride()
let wipeTimer1: ReturnType<typeof setTimeout> | null = null
let wipeTimer2: ReturnType<typeof setTimeout> | null = null

export const useScrollStore = create<ScrollState>((set, get) => ({
  progress: initialOverride ?? 0,
  shiftProgress: 0,
  override: initialOverride,
  ready: false,
  lenis: null,
  dockTheme: 'dark',
  activeSection: { id: 'hero-runway', label: 'خانه' },
  drawerOpen: false,
  wipePhase: 'idle',

  setProgress: (progress) => {
    if (get().override !== null) return
    set({ progress })
  },
  setShiftProgress: (shiftProgress) => set({ shiftProgress }),
  setReady: (ready) => {
    set({ ready })
    const l = get().lenis
    if (l) {
      if (ready) l.start()
      else l.stop()
    }
  },
  setLenis: (lenis) => set({ lenis }),
  setDockTheme: (dockTheme) => {
    if (get().dockTheme !== dockTheme) set({ dockTheme })
  },
  setActiveSection: (activeSection) => {
    if (get().activeSection.id !== activeSection.id) set({ activeSection })
  },
  setDrawerOpen: (drawerOpen) => set({ drawerOpen }),
  toggleDrawer: () => set((s) => ({ drawerOpen: !s.drawerOpen })),

  goTo: (p) => {
    const hero = document.getElementById('hero-runway')
    const max = hero
      ? Math.max(1, hero.offsetHeight - window.innerHeight)
      : Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    const y = Math.max(0, Math.min(1, p)) * max
    const l = get().lenis
    if (l) l.scrollTo(y, { duration: 2.2, easing: (t) => 1 - Math.pow(1 - t, 4) })
    else window.scrollTo({ top: y, behavior: 'smooth' })
  },

  triggerWipe: (onMidpoint) => {
    if (wipeTimer1) clearTimeout(wipeTimer1)
    if (wipeTimer2) clearTimeout(wipeTimer2)
    set({ wipePhase: 'in', drawerOpen: false })
    wipeTimer1 = setTimeout(() => {
      onMidpoint?.()
      set({ wipePhase: 'out' })
      wipeTimer2 = setTimeout(() => set({ wipePhase: 'idle' }), 540)
    }, 420)
  },

  navigateToSection: (selector, opts = { wipe: true }) => {
    const jump = () => {
      const el = selector === '#top' ? null : document.querySelector<HTMLElement>(selector)
      const top = el ? el.getBoundingClientRect().top + window.scrollY : 0
      const l = get().lenis
      if (l) l.scrollTo(top, { immediate: Boolean(opts.wipe), duration: opts.wipe ? 0 : 1.6 })
      else window.scrollTo({ top, behavior: opts.wipe ? 'auto' : 'smooth' })
    }
    if (opts.wipe) get().triggerWipe(jump)
    else {
      set({ drawerOpen: false })
      jump()
    }
  },
}))

if (typeof window !== 'undefined') {
  ;(window as unknown as { __banlogSetP?: (p: number) => void }).__banlogSetP = (p: number) => {
    const clamped = Math.max(0, Math.min(1, p))
    useScrollStore.setState({ progress: clamped, override: clamped })
  }
}
