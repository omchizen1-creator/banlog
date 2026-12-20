/**
 * Single source of truth for world layout + camera choreography.
 * All models are normalised by the asset pipeline (pivot at base, fixed height),
 * so placement here is deterministic. Units: metres.
 *
 * After the first `npm run assets`, open /?debug to orbit freely and tune
 * `rotationY` so each model faces the camera path.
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
  tower: { url: '/assets/models/owl_tower.glb', position: [-30, 0, -78], rotationY: 0 },
  mountains: { url: '/assets/models/mountain_backdrop.glb', position: [40, -6, -380], rotationY: 0, scale: 1.6 },
  owl: { url: '/assets/models/owl.glb', position: [0, 0, 0], rotationY: 0 },
  scroll: { url: '/assets/models/scroll.glb', position: [0, 0, 0], rotationY: 0 },
  lantern: { url: '/assets/models/lantern.glb', position: [0, 0, 0], rotationY: 0 },
} satisfies Record<string, Placement>

export const HDRI = '/assets/hdri/sunset.hdr'
export const GROUND_TEX = '/assets/textures/ground'

export const TOWER_HEIGHT = 72
export const TOWER_CENTER: Vec3 = MODELS.tower.position

/** Lantern rig around the gate: amber = welcoming, emerald = magic accent */
export const GATE_LANTERNS: { position: Vec3; tone: 'amber' | 'emerald' }[] = [
  { position: [-7.5, 6.5, 9], tone: 'amber' },
  { position: [7.5, 6.5, 9], tone: 'amber' },
  { position: [-4, 11, 6], tone: 'emerald' },
  { position: [4, 11, 6], tone: 'emerald' },
]

export const COLORS = {
  emerald: '#2dffb0',
  emeraldDeep: '#0f7a55',
  amber: '#ffb35c',
  sunset: '#ff8a4c',
  haze: '#d8a57e',
}

export type Shot = { at: number; pos: Vec3; look: Vec3; fov: number }

/** Rising helix around the Owl Tower (one revolution, climbing to the crown). */
function towerHelix(from: number, to: number, steps = 7): Shot[] {
  const [cx, , cz] = TOWER_CENTER
  const shots: Shot[] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const angle = Math.PI * 0.35 + t * Math.PI * 2.1
    const radius = 30 - t * 10
    const y = 10 + t * (TOWER_HEIGHT + 4)
    shots.push({
      at: from + (to - from) * t,
      pos: [cx + Math.sin(angle) * radius, y, cz + Math.cos(angle) * radius],
      look: [cx, Math.min(y + 6 + t * 6, TOWER_HEIGHT + 6), cz],
      fov: 40 + t * 14,
    })
  }
  return shots
}

/**
 * Journey: hero wide → approach → push through the gate → courtyard →
 * tilt-up reveal of the tower → helix ascent → crest above the clouds into the sunset.
 */
export const SHOTS: Shot[] = [
  { at: 0.0, pos: [0, 1.8, 92], look: [0, 16, 0], fov: 34 },
  { at: 0.1, pos: [4, 2.6, 58], look: [0, 12, 0], fov: 36 },
  { at: 0.2, pos: [0, 3.2, 26], look: [0, 7, 0], fov: 40 },
  { at: 0.3, pos: [0, 3.4, 6], look: [0, 4.5, -20], fov: 48 },
  { at: 0.38, pos: [-2, 4, -18], look: [-18, 18, -70], fov: 44 },
  { at: 0.48, pos: [-10, 6, -36], look: [-30, 40, -78], fov: 38 },
  ...towerHelix(0.56, 0.92),
  { at: 1.0, pos: [TOWER_CENTER[0] + 34, TOWER_HEIGHT + 22, TOWER_CENTER[2] + 46], look: [TOWER_CENTER[0] - 60, TOWER_HEIGHT + 4, TOWER_CENTER[2] - 200], fov: 50 },
]

/** HUD beats on the 0–1 journey: [fadeInStart, fadeOutEnd] */
export const BEATS = {
  intro: [0, 0.09],
  gate: [0.2, 0.33],
  tower: [0.44, 0.56],
  news: [0.6, 1.01],
} as const

/** Gate-opening animation (if the castle model ships one) scrubs over this window */
export const GATE_ANIMATION_WINDOW: [number, number] = [0.16, 0.3]

/** Owls + scrolls fade in as the tower is revealed */
export const TOWER_LIFE_START = 0.42
