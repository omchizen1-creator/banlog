/**
 * BANLOG hero — "Owl Sanctuary" (Section 04 rebuild).
 *
 * World layout (metres, camera walks toward -Z):
 *   z  34 → 9   : colonnade corridor, candle-lined stone floor (y = 0)
 *   z   9 → -3  : 10-step staircase rising to y = STAIR_TOP
 *   z  -4.6     : the Owl Door (two leaves, opens inward)
 *   z  < -5     : blinding sanctuary light (whiteout → editorial magazine)
 */

export const PALETTE = {
  ink: '#020408',
  emerald: '#2dffb0',
  emeraldDeep: '#0f7a55',
  amber: '#ffb35c',
  candle: '#ff9a3c',
  holy: '#fff1d6',
} as const

export const CORRIDOR = {
  start: 34,
  end: 9,
  halfWidth: 4.2,
  pillarX: 5.2,
  pillarEvery: 4.2,
  ceiling: 13,
} as const

export const STAIRS = {
  zStart: 9,
  steps: 10,
  depth: 1.2,
  rise: 0.3,
  halfWidth: 3.6,
} as const

export const STAIR_TOP = STAIRS.steps * STAIRS.rise // 3.0
export const STAIR_END_Z = STAIRS.zStart - STAIRS.steps * STAIRS.depth // -3

export const DOOR = {
  z: -4.6,
  width: 6.4,
  height: 10.5,
  baseY: STAIR_TOP,
} as const

const EYE = 1.68

export type Shot = { at: number; pos: [number, number, number]; look: [number, number, number]; fov: number }

/**
 * Rhythm (user brief): a trembling, frightened person walks forward until they
 * reach the door; the door opens and they step inside.
 */
export const SHOTS: Shot[] = [
  // Far end of the corridor, frozen, staring at the distant door
  { at: 0.0, pos: [0, EYE, 32], look: [0, 5.2, DOOR.z], fov: 42 },
  // First hesitant steps between the candles
  { at: 0.14, pos: [0.35, EYE, 25], look: [0.2, 5.4, DOOR.z], fov: 40 },
  // Half-way: glance aside at the hanging chains (fear checks the shadows)
  { at: 0.26, pos: [-0.4, EYE, 18], look: [-1.6, 6.4, DOOR.z], fov: 38 },
  // Foot of the stairs — the door now towers overhead
  { at: 0.38, pos: [0.1, EYE, 10.5], look: [0, 7.4, DOOR.z], fov: 36 },
  // Climbing, slow, heavy
  { at: 0.5, pos: [0, EYE + 1.5, 4], look: [0, 7.2, DOOR.z], fov: 34 },
  // Standing at the door, light bleeding through the seam — peak dread
  { at: 0.6, pos: [0, EYE + STAIR_TOP, -1.2], look: [0, 6.4, DOOR.z], fov: 33 },
  // Door swings open — FOV breathes wider
  { at: 0.74, pos: [0, EYE + STAIR_TOP, -2.6], look: [0, 5.0, -30], fov: 44 },
  // Step through into the light
  { at: 0.88, pos: [0, EYE + STAIR_TOP, -8], look: [0, 4.8, -40], fov: 54 },
  { at: 1.0, pos: [0, EYE + STAIR_TOP, -14], look: [0, 4.8, -50], fov: 60 },
]

/** HUD beats inside the hero runway (0–1 progress) */
export const BEATS = {
  intro: [0, 0.12],
  approach: [0.16, 0.36],
  gate: [0.5, 0.64],
  tower: [0.76, 0.9],
} as const

/** Door leaves rotate open across this window */
export const GATE_ANIMATION_WINDOW: [number, number] = [0.6, 0.76]

/** Whiteout as the visitor crosses the threshold */
export const WHITEOUT_WINDOW: [number, number] = [0.84, 0.98]

/** Deterministic pseudo-random (render-pure) */
export function hash(n: number) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}
