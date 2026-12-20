import { create } from 'zustand'
import type Lenis from 'lenis'

export type DockTheme = 'dark' | 'light' | 'accent' | 'hidden'

export type ActiveSection = {
  id: string
  label: string
  eyebrow?: string
}

export type WipePhase = 'idle' | 'in' | 'out'

export const SCENE_META: { id: string; label: string; theme: DockTheme }[] = [
  { id: 'hero', label: 'خانه', theme: 'dark' },
  { id: 'about', label: 'درباره', theme: 'light' },
  { id: 'cover', label: 'در تحریریه', theme: 'light' },
  { id: 'work', label: 'برگزیده‌ها', theme: 'dark' },
  { id: 'shorts', label: 'ریلز', theme: 'light' },
  { id: 'spotlights', label: 'نقد و گیم', theme: 'accent' },
  { id: 'trust', label: 'اعتماد', theme: 'light' },
  { id: 'contact', label: 'تماس', theme: 'dark' },
]

function readOverride(): number | null {
  if (typeof window === 'undefined') return null
  const raw = new URLSearchParams(window.location.search).get('p')
  if (raw === null) return null
  const v = Number(raw)
  return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : null
}

type ScrollState = {
  /** 0 → 1 progress inside Scene 0 (3D Owl Sanctuary walk & door opening) */
  progress: number
  /** 0 → 1 handoff (1 when activeScene > 0 so WebGL auto-pauses cleanly) */
  shiftProgress: number
  override: number | null
  ready: boolean
  lenis: Lenis | null
  /** Active full-viewport scene index (0..SCENE_META.length - 1) */
  activeScene: number
  /** Sub-step inside Scene 0 (0=wide, 1=stairs, 2=door opening) or Scene 3 (work slide) */
  heroStep: number
  workSlide: number
  isTransitioning: boolean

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
  setHeroStep: (step: number) => void
  setWorkSlide: (slide: number) => void
  setIsTransitioning: (v: boolean) => void
  goToScene: (idx: number) => void
  goTo: (p: number) => void
  navigateToSection: (selector: string, opts?: { wipe?: boolean }) => void
  triggerWipe: (onMidpoint?: () => void) => void
}

const initialOverride = readOverride()
let wipeTimer1: ReturnType<typeof setTimeout> | null = null
let wipeTimer2: ReturnType<typeof setTimeout> | null = null

const SELECTOR_TO_SCENE: Record<string, number> = {
  '#top': 0,
  '#hero': 0,
  '#universe-editorial': 1,
  '#about': 1,
  '#work-cover': 2,
  '#work': 3,
  '#shorts': 4,
  '#personal-edits': 5,
  '#clients': 6,
  '#contact': 7,
}

export const useScrollStore = create<ScrollState>((set, get) => ({
  progress: initialOverride ?? 0,
  shiftProgress: 0,
  override: initialOverride,
  ready: false,
  lenis: null,
  activeScene: 0,
  heroStep: 0,
  workSlide: 0,
  isTransitioning: false,
  dockTheme: 'dark',
  activeSection: { id: 'hero', label: 'خانه' },
  drawerOpen: false,
  wipePhase: 'idle',

  setProgress: (progress) => {
    if (get().override !== null) return
    set({ progress })
  },
  setShiftProgress: (shiftProgress) => set({ shiftProgress }),
  setReady: (ready) => set({ ready }),
  setLenis: (lenis) => set({ lenis }),
  setDockTheme: (dockTheme) => {
    if (get().dockTheme !== dockTheme) set({ dockTheme })
  },
  setActiveSection: (activeSection) => {
    if (get().activeSection.id !== activeSection.id) set({ activeSection })
  },
  setDrawerOpen: (drawerOpen) => set({ drawerOpen }),
  toggleDrawer: () => set((s) => ({ drawerOpen: !s.drawerOpen })),
  setHeroStep: (heroStep) => set({ heroStep }),
  setWorkSlide: (workSlide) => set({ workSlide }),
  setIsTransitioning: (isTransitioning) => set({ isTransitioning }),

  goToScene: (idx) => {
    const clamped = Math.max(0, Math.min(SCENE_META.length - 1, idx))
    const meta = SCENE_META[clamped]
    set({
      activeScene: clamped,
      dockTheme: meta.theme,
      activeSection: { id: meta.id, label: meta.label },
      shiftProgress: clamped > 0 ? 1 : 0,
      drawerOpen: false,
    })
  },

  goTo: (p) => set({ progress: Math.max(0, Math.min(1, p)) }),

  triggerWipe: (onMidpoint) => {
    if (wipeTimer1) clearTimeout(wipeTimer1)
    if (wipeTimer2) clearTimeout(wipeTimer2)
    set({ wipePhase: 'in', drawerOpen: false })
    wipeTimer1 = setTimeout(() => {
      onMidpoint?.()
      set({ wipePhase: 'out' })
      wipeTimer2 = setTimeout(() => set({ wipePhase: 'idle' }), 560)
    }, 440)
  },

  navigateToSection: (selector, opts = { wipe: true }) => {
    const targetIdx = SELECTOR_TO_SCENE[selector] ?? 0
    const apply = () => get().goToScene(targetIdx)
    if (opts.wipe) get().triggerWipe(apply)
    else apply()
  },
}))

if (typeof window !== 'undefined') {
  ;(window as unknown as { __banlogSetP?: (p: number) => void }).__banlogSetP = (p: number) => {
    const clamped = Math.max(0, Math.min(1, p))
    useScrollStore.setState({ progress: clamped, override: clamped })
  }
}
