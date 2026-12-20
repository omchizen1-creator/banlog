import { Color, Mesh, MeshStandardMaterial, Object3D, Texture } from 'three'
import { clone as skeletonClone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { COLORS } from '../scene.config'

type Options = {
  envIntensity?: number
  shadows?: boolean
  /** multiply emissive on parts whose names look like light sources */
  glow?: boolean
  /** extra emissive tint for everything (e.g. parchment glow) */
  tint?: { color: string; intensity: number }
}

const AMBER = new Color(COLORS.amber)
const EMERALD = new Color(COLORS.emerald)
const LIGHT_RE = /lantern|lamp|candle|torch|fire|flame|window_glow|light/i
const MAGIC_RE = /crystal|magic|rune|gem|emerald|glow|portal/i

/**
 * Clones (skeleton-safe) and art-directs an auto-sourced model:
 * shadows, env intensity, anisotropic filtering and HDR emissive on light sources
 * so Bloom picks them up.
 */
export function prepareModel(source: Object3D, opts: Options = {}) {
  const { envIntensity = 1, shadows = true, glow = true, tint } = opts
  const root = skeletonClone(source)

  root.traverse((o) => {
    const mesh = o as Mesh
    if (!mesh.isMesh) return
    mesh.castShadow = shadows
    mesh.receiveShadow = shadows
    const process = (m: MeshStandardMaterial) => {
      const mat = m.clone()
      if ('envMapIntensity' in mat) mat.envMapIntensity = envIntensity
      for (const key of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap'] as const) {
        const tex = mat[key] as Texture | null
        if (tex) tex.anisotropy = 8
      }
      const name = `${mat.name} ${mesh.name}`
      if (glow && mat.emissive) {
        if (LIGHT_RE.test(name)) {
          mat.emissive.copy(AMBER)
          mat.emissiveIntensity = 4
        } else if (MAGIC_RE.test(name)) {
          mat.emissive.copy(EMERALD)
          mat.emissiveIntensity = 5
        } else if (mat.emissiveMap) {
          mat.emissiveIntensity = Math.max(mat.emissiveIntensity, 2.5)
        }
      }
      if (tint && mat.emissive) {
        mat.emissive.set(tint.color)
        mat.emissiveIntensity = tint.intensity
      }
      return mat
    }
    mesh.material = Array.isArray(mesh.material)
      ? (mesh.material as MeshStandardMaterial[]).map(process)
      : process(mesh.material as MeshStandardMaterial)
  })
  return root
}
