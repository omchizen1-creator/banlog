'use client'

import { useScrollStore } from '../scroll/store'

const COLUMNS = [0, 1, 2, 3, 4, 5, 6]

/**
 * Suho-inspired 7-column staggered vertical glass-refraction / emerald-ink
 * curtain wipe triggered when navigating across universes or routes.
 */
export function PageWipe() {
  const phase = useScrollStore((s) => s.wipePhase)
  if (phase === 'idle') return null

  return (
    <div className={`wipe wipe--${phase}`} aria-hidden>
      <div className="wipe__cols">
        {COLUMNS.map((i) => (
          <div
            key={i}
            className="wipe__col"
            style={{ ['--col-i' as string]: i }}
          />
        ))}
      </div>
      <div className="wipe__mark">
        <svg viewBox="0 0 64 64" width="44" height="44" aria-hidden>
          <path
            d="M32 8 C19 8 12 18 12 31 C12 46 22 55 32 57 C42 55 52 46 52 31 C52 18 45 8 32 8 Z"
            fill="none"
            stroke="#2dffb0"
            strokeWidth="2.4"
          />
          <circle cx="24" cy="30" r="5.5" fill="none" stroke="#ffb35c" strokeWidth="2.2" />
          <circle cx="40" cy="30" r="5.5" fill="none" stroke="#ffb35c" strokeWidth="2.2" />
          <path d="M32 35 L29 40 L32 43 L35 40 Z" fill="#2dffb0" />
        </svg>
        <span>بان‌لاگ</span>
      </div>
    </div>
  )
}
