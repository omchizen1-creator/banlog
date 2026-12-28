'use client'

import { create } from 'zustand'
import {
  computeTehranSolarState,
  resolvePhaseFromQuery,
  type DayPhase,
  type TehranSolarState,
} from '../lib/living-world/tehranTime'
import {
  computeSeasonalState,
  resolveOccasionFromQuery,
  resolveSeasonFromQuery,
  type PersianSeason,
  type SeasonalEnvironmentState,
  type SpecialOccasion,
} from '../lib/living-world/persianSeason'

export type EnvironmentMotionMode = 'full' | 'reduced' | 'off'
export type ReadingMode = 'cinematic' | 'direct'

const STORAGE_MOTION = 'banlog-environment-motion'
const STORAGE_READING = 'banlog-reading-mode'
const SESSION_CASTLE = 'banlog-visited-castle'

function readInitialMotion(): EnvironmentMotionMode {
  if (typeof window === 'undefined') return 'full'
  try {
    const saved = window.localStorage.getItem(STORAGE_MOTION)
    if (saved === 'full' || saved === 'reduced' || saved === 'off') return saved
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'reduced'
  } catch {
    // ignore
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

type PreferencesState = {
  /** Living illustration environmental animation level */
  companionMode: EnvironmentMotionMode
  readingMode: ReadingMode
  hasVisitedCastle: boolean
  focusedStoryIndex: number
  hydrated: boolean

  /** Real Tehran solar state & Persian seasonal state (auto-refreshes + supports preview overrides) */
  timeOverride: DayPhase | null
  seasonOverride: PersianSeason | null
  occasionOverride: SpecialOccasion | null
  solar: TehranSolarState
  seasonal: SeasonalEnvironmentState

  hydrate: () => void
  refreshWorldClock: () => void
  setCompanionMode: (mode: EnvironmentMotionMode) => void
  cycleCompanionMode: () => void
  setReadingMode: (mode: ReadingMode) => void
  markCastleVisited: () => void
  setFocusedStoryIndex: (idx: number) => void
  setTimeOverride: (phase: DayPhase | null) => void
  setSeasonOverride: (season: PersianSeason | null) => void
}

export const usePreferencesStore = create<PreferencesState>((set, get) => ({
  companionMode: 'full',
  readingMode: 'cinematic',
  hasVisitedCastle: false,
  focusedStoryIndex: 0,
  hydrated: false,

  timeOverride: null,
  seasonOverride: null,
  occasionOverride: null,
  solar: computeTehranSolarState(new Date(), null),
  seasonal: computeSeasonalState(new Date(), null, null),

  hydrate: () => {
    if (get().hydrated) return
    let timeOverride: DayPhase | null = null
    let seasonOverride: PersianSeason | null = null
    let occasionOverride: SpecialOccasion | null = null
    let visited = false
    if (typeof window !== 'undefined') {
      const qs = new URLSearchParams(window.location.search)
      timeOverride = resolvePhaseFromQuery(qs.get('time'))
      seasonOverride = resolveSeasonFromQuery(qs.get('season'))
      occasionOverride = resolveOccasionFromQuery(qs.get('occasion'))
      try {
        visited = window.sessionStorage.getItem(SESSION_CASTLE) === '1'
      } catch {
        visited = false
      }
    }
    const now = new Date()
    set({
      companionMode: readInitialMotion(),
      readingMode: readInitialReading(),
      hasVisitedCastle: visited,
      timeOverride,
      seasonOverride,
      occasionOverride,
      solar: computeTehranSolarState(now, timeOverride),
      seasonal: computeSeasonalState(now, seasonOverride, occasionOverride),
      hydrated: true,
    })
  },

  refreshWorldClock: () => {
    const { timeOverride, seasonOverride, occasionOverride } = get()
    const now = new Date()
    set({
      solar: computeTehranSolarState(now, timeOverride),
      seasonal: computeSeasonalState(now, seasonOverride, occasionOverride),
    })
  },

  setCompanionMode: (mode) => {
    set({ companionMode: mode })
    try {
      window.localStorage.setItem(STORAGE_MOTION, mode)
    } catch {
      // ignore
    }
  },

  cycleCompanionMode: () => {
    const order: EnvironmentMotionMode[] = ['full', 'reduced', 'off']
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

  setTimeOverride: (phase) => {
    set({
      timeOverride: phase,
      solar: computeTehranSolarState(new Date(), phase),
    })
  },

  setSeasonOverride: (season) => {
    const { occasionOverride } = get()
    set({
      seasonOverride: season,
      seasonal: computeSeasonalState(new Date(), season, occasionOverride),
    })
  },
}))
