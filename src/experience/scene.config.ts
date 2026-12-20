/**
 * BANLOG Hero — Photorealistic 3D Depth-Displaced Owl Sanctuary Stage.
 *
 * Coordinate system:
 *   Stage plane at z = 0, width = 24, height = 13.40 (matches 1920x1072 exterior.webp)
 *   Foreground wet floor & braziers displace forward to z ≈ +2.1
 *   Portal archway & Owl Door lock seamlessly at z = 0.0
 *   Photorealistic Sanctuary Interior Hall sits behind the doorway at z = -5.5
 */

export const PALETTE = {
  ink: '#020408',
  emerald: '#2dffb0',
  emeraldDeep: '#0f7a55',
  amber: '#ffb35c',
  holy: '#d9fff0',
} as const

export const STAGE = {
  width: 24,
  height: 13.4,
  depthScale: 4.4,
  depthBias: -2.2,
} as const

/** Exact pixel-calibrated gothic doorway coordinates in normalized UV (0..1) */
export const DOOR_UV = {
  uLeft: 0.448,
  uSeam: 0.568,
  uRight: 0.688,
  vTop: 0.165,
  vBottom: 0.618,
} as const

export function uvToWorld(u: number, v: number, z = 0): [number, number, number] {
  return [(u - 0.5) * STAGE.width, (0.5 - v) * STAGE.height, z]
}

export const DOOR_WORLD = {
  leftX: (DOOR_UV.uLeft - 0.5) * STAGE.width, // -1.248
  seamX: (DOOR_UV.uSeam - 0.5) * STAGE.width, // +1.632
  rightX: (DOOR_UV.uRight - 0.5) * STAGE.width, // +4.512
  leafW: (DOOR_UV.uSeam - DOOR_UV.uLeft) * STAGE.width, // 2.880
  topY: (0.5 - DOOR_UV.vTop) * STAGE.height, // +4.489
  bottomY: (0.5 - DOOR_UV.vBottom) * STAGE.height, // -1.581
  height: (DOOR_UV.vBottom - DOOR_UV.vTop) * STAGE.height, // 6.070
  centerY: (0.5 - (DOOR_UV.vTop + DOOR_UV.vBottom) * 0.5) * STAGE.height, // +1.454
} as const

export type Shot = { at: number; pos: [number, number, number]; look: [number, number, number]; fov: number }

/**
 * First-person trembling walk up the moonlit stone steps toward the sculpted golden
 * Owl Door → peak suspense at the glowing emerald seam → the two owl wings swing
 * open in 3D → stepping inside the photorealistic gothic sanctuary hall.
 */
export const SHOTS: Shot[] = [
  // 0.00: Wide establishing view at the foot of the wet moonlit steps — full castle, moon, braziers & Owl Door
  { at: 0.0, pos: [0.0, -0.35, 13.4], look: [0.25, 0.25, 0], fov: 44 },
  // 0.18: First hesitant steps up the wet stone stairs past the emerald braziers
  { at: 0.18, pos: [0.55, 0.05, 11.4], look: [0.95, 0.75, 0], fov: 42 },
  // 0.36: Passing between the two hooded lantern-bearing stone statues
  { at: 0.36, pos: [1.15, 0.55, 7.8], look: [1.45, 1.15, 0], fov: 40 },
  // 0.54: Top of the stairs — standing right before the towering sculpted golden Owl Door (peak dread)
  { at: 0.54, pos: [1.58, 1.1, 4.4], look: [1.63, 1.38, 0], fov: 38 },
  // 0.68: The sculpted golden Owl Door splits down the emerald seam and swings inward!
  { at: 0.68, pos: [1.63, 1.25, 3.1], look: [1.63, 1.32, -5.5], fov: 42 },
  // 0.84: Stepping through the open gothic archway into the glowing sanctuary hall
  { at: 0.84, pos: [1.63, 1.22, 0.2], look: [1.63, 1.22, -6.0], fov: 48 },
  // 1.00: Deep inside the Owl Sanctuary cathedral hall before transitioning to editorial magazine
  { at: 1.0, pos: [1.63, 1.18, -2.0], look: [1.63, 1.18, -8.0], fov: 50 },
]

/** HUD beats inside the hero runway (0–1 progress) */
export const BEATS = {
  intro: [0, 0.14],
  approach: [0.18, 0.42],
  gate: [0.46, 0.62],
  tower: [0.74, 0.94],
} as const

/** Sculpted Owl Door leaves swing open across this progress window */
export const GATE_ANIMATION_WINDOW: [number, number] = [0.55, 0.76]

/** Soft emerald-light bloom transition at the very end of the hero runway */
export const WHITEOUT_WINDOW: [number, number] = [0.94, 1.0]

/** Deterministic pseudo-random (render-pure) */
export function hash(n: number) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}
