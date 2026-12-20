/**
 * Single source of truth for world layout + trembling first-person camera choreography.
 * All models are normalised by the asset pipeline (pivot at base, fixed height),
 * so placement here is deterministic. Units: metres.
 */

export type Vec3 = [number, number, number]

export type Placement = {
  url: string
  position: Vec3
  rotationY: number
  scale?: number
}

export const MODELS = {
  castle: { url: '/assets/models/castle_entrance.glb', position: [0, 0, 0], rotationY: 0 },
  tower: { url: '/assets/models/owl_tower.glb', position: [-28, 0, -76], rotationY: 0 },
  mountains: { url: '/assets/models/mountain_backdrop.glb', position: [40, -6, -380], rotationY: 0, scale: 1.6 },
  owl: { url: '/assets/models/owl.glb', position: [0, 0, 0], rotationY: 0 },
  scroll: { url: '/assets/models/scroll.glb', position: [0, 0, 0], rotationY: 0 },
  lantern: { url: '/assets/models/lantern.glb', position: [0, 0, 0], rotationY: 0 },
} satisfies Record<string, Placement>

export const HDRI = '/assets/hdri/sunset.hdr'
export const GROUND_TEX = '/assets/textures/ground'

export const TOWER_HEIGHT = 72
export const TOWER_CENTER: Vec3 = MODELS.tower.position

/** Lantern corridor guiding the trembling approach toward the gate */
export const GATE_LANTERNS: { position: Vec3; tone: 'amber' | 'emerald' }[] = [
  { position: [-6.8, 3.8, 42], tone: 'amber' },
  { position: [6.8, 3.8, 42], tone: 'amber' },
  { position: [-6.2, 4.4, 24], tone: 'amber' },
  { position: [6.2, 4.4, 24], tone: 'amber' },
  { position: [-7.2, 6.2, 9], tone: 'amber' },
  { position: [7.2, 6.2, 9], tone: 'amber' },
  { position: [-4.2, 10.6, 5.5], tone: 'emerald' },
  { position: [4.2, 10.6, 5.5], tone: 'emerald' },
]

export const COLORS = {
  emerald: '#2dffb0',
  emeraldDeep: '#0f7a55',
  amber: '#ffb35c',
  sunset: '#ff8a4c',
  haze: '#1a1f24',
}

export type Shot = { at: number; pos: Vec3; look: Vec3; fov: number }

/**
 * First-person trembling walk toward the gate -> pause/dread at the seal ->
 * gate parts open -> stepping inside the courtyard -> upward reveal of the Owl Tower.
 */
export const SHOTS: Shot[] = [
  // 0.00: Standing far down the misted path at human eye level (1.72m), looking up at the looming gate
  { at: 0.0, pos: [0, 1.72, 62], look: [0, 9.5, 0], fov: 38 },
  // 0.16: Hesitant steps forward between the first pair of flickering lanterns
  { at: 0.16, pos: [0.45, 1.74, 41], look: [0, 8.2, 2], fov: 36 },
  // 0.30: Closer, breathing heavier — FOV tightens nervously on the glowing owl seal
  { at: 0.3, pos: [-0.3, 1.7, 21], look: [0, 7.6, 2], fov: 33 },
  // 0.42: Right in front of the sealed gate — peak suspense before it unlocks
  { at: 0.42, pos: [0, 1.72, 10.5], look: [0, 7.8, 1.5], fov: 32 },
  // 0.56: Gate parts open! Stepping across the glowing threshold — FOV widens with wonder
  { at: 0.56, pos: [0, 2.1, -2], look: [-4, 8.5, -28], fov: 46 },
  // 0.72: Inside the inner courtyard, tilting up toward the Owl Tower
  { at: 0.72, pos: [-6, 3.6, -24], look: [-24, 24, -72], fov: 48 },
  // 0.88: Ascending sweep toward the tower crown
  { at: 0.88, pos: [-14, 16, -42], look: [-28, 42, -76], fov: 44 },
  // 1.00: Cresting into the sunset before the Universe Shift into the editorial magazine
  { at: 1.0, pos: [-4, 34, -54], look: [-28, 52, -96], fov: 50 },
]

/** HUD beats inside the 3D Hero runway (0–1 hero progress) */
export const BEATS = {
  intro: [0, 0.16],
  approach: [0.18, 0.42],
  gate: [0.44, 0.66],
  tower: [0.7, 0.98],
} as const

/** Gate-opening animation scrubs exactly as the viewer stands at the threshold and steps through */
export const GATE_ANIMATION_WINDOW: [number, number] = [0.36, 0.58]

/** Owls + scrolls awaken once we pass through the gate */
export const TOWER_LIFE_START = 0.52
