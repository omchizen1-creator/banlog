/**
 * Shared Environmental Wind Model for BANLOG Living Illustrations.
 * Ensures independent atmospheric elements (torch flames, rising smoke, mist layers,
 * seasonal petals/leaves/snow, and subtle owl feather shimmer) respond coherently
 * to the same underlying gusts and breezes rather than moving in disconnected loops.
 */
export interface WindSample {
  /** Normalized horizontal wind force (-1..1, positive blows right) */
  forceX: number
  /** Gust envelope (0..1) */
  gust: number
  /** High-frequency turbulence (-1..1) */
  turbulence: number
}

export function sampleEnvironmentalWind(elapsedSec: number, gustBoost = 0): WindSample {
  const baseBreeze = Math.sin(elapsedSec * 0.27) * 0.35 + Math.sin(elapsedSec * 0.61 + 1.4) * 0.2
  const naturalGust = Math.pow(Math.max(0, Math.sin(elapsedSec * 0.19 + 0.8)), 4) * 0.45
  const gust = Math.min(1, naturalGust + gustBoost * 0.55)
  const turbulence = Math.sin(elapsedSec * 3.7) * 0.5 + Math.cos(elapsedSec * 6.3 + 0.9) * 0.5
  const forceX = Math.max(-1, Math.min(1, baseBreeze + gust * 0.65 + turbulence * 0.08))
  return { forceX, gust, turbulence }
}
