'use client'

import { create } from 'zustand'

export type CompanionMotionMode = 'full' | 'reduced' | 'off'
export type ReadingMode = 'cinematic' | 'direct'

export type CuriousTarget = {
  active: boolean
  /** Normalized viewport pointer/anchor coordinates (-1..1) */
  nx: number
  ny: number
  label?: string
}

const STORAGE_COMPANION = 'banlog-companion-motion'
const STORAGE_READING = 'banlog-reading-mode'
const SESSION_CASTLE = 'banlog-visited-castle'

function readInitialCompanion(): CompanionMotionMode {
  if (typeof window === 'undefined') return 'full'
  try {
    const saved = window.localStorage.getItem(STORAGE_COMPANION)
    if (saved === 'full' || saved === 'reduced' || saved === 'off') return saved
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'reduced'
  } catch {
    // ignore storage restriction
  }
  return 'full'
}

function readInitialReading(): ReadingMode {
  if (typeof window === 'undefined') return 'cinematic'
  try {
    const qs = new URLSearchParams(window.location.search)
    if (qs.get('mode') === 'direct') return 'direct'
    const saved = window.localStorage.getItem(STORAGE_READING)
    if (saved === 'direct' || saved === 'cinematic') return saved
  } catch {
    // ignore
  }
  return 'cinematic'
}

function readHasVisitedCastle(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.sessionStorage.getItem(SESSION_CASTLE) === '1'
  } catch {
    return false
  }
}

type PreferencesState = {
  companionMode: CompanionMotionMode
  readingMode: ReadingMode
  hasVisitedCastle: boolean
  focusedStoryIndex: number
  curiousTarget: CuriousTarget
  hydrated: boolean

  hydrate: () => void
  setCompanionMode: (mode: CompanionMotionMode) => void
  cycleCompanionMode: () => void
  setReadingMode: (mode: ReadingMode) => void
  markCastleVisited: () => void
  setFocusedStoryIndex: (idx: number) => void
  setCuriousTarget: (target: CuriousTarget) => void
}

export const usePreferencesStore = create<PreferencesState>((set, get) => ({
  companionMode: 'full',
  readingMode: 'cinematic',
  hasVisitedCastle: false,
  focusedStoryIndex: 0,
  curiousTarget: { active: false, nx: 0, ny: 0 },
  hydrated: false,

  hydrate: () => {
    if (get().hydrated) return
    set({
      companionMode: readInitialCompanion(),
      readingMode: readInitialReading(),
      hasVisitedCastle: readHasVisitedCastle(),
      hydrated: true,
    })
  },

  setCompanionMode: (mode) => {
    set({ companionMode: mode })
    try {
      window.localStorage.setItem(STORAGE_COMPANION, mode)
    } catch {
      // ignore
    }
  },

  cycleCompanionMode: () => {
    const order: CompanionMotionMode[] = ['full', 'reduced', 'off']
    const next = order[(order.indexOf(get().companionMode) + 1) % order.length]
    get().setCompanionMode(next)
  },

  setReadingMode: (mode) => {
    set({ readingMode: mode })
    try {
      window.localStorage.setItem(STORAGE_READING, mode)
    } catch {
      // ignore
    }
  },

  markCastleVisited: () => {
    if (get().hasVisitedCastle) return
    set({ hasVisitedCastle: true })
    try {
      window.sessionStorage.setItem(SESSION_CASTLE, '1')
    } catch {
      // ignore
    }
  },

  setFocusedStoryIndex: (idx) => set({ focusedStoryIndex: idx }),
  setCuriousTarget: (curiousTarget) => set({ curiousTarget }),
}))
