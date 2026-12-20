'use client'

import { useMemo } from 'react'
import { useTexture } from '@react-three/drei'
import { RepeatWrapping, SRGBColorSpace, type Texture } from 'three'

export type PbrSet = { map: Texture; normalMap: Texture; roughnessMap: Texture; aoMap: Texture }

const url = (name: string, map: string) => `/assets/textures/${name}/${map}.webp`

export const PBR_SETS = ['stone_floor', 'stone_wall', 'door_wood', 'iron'] as const
export type PbrName = (typeof PBR_SETS)[number]

/**
 * Loads a Poly Haven PBR set and returns independent, tiled clones so each
 * surface can have its own repeat without fighting over the cached originals.
 */
export function usePbr(name: PbrName, rx = 1, ry = 1): PbrSet {
  const base = useTexture({
    map: url(name, 'color'),
    normalMap: url(name, 'normal'),
    roughnessMap: url(name, 'roughness'),
    aoMap: url(name, 'ao'),
  }) as PbrSet

  return useMemo(() => {
    const out = {} as PbrSet
    for (const key of Object.keys(base) as (keyof PbrSet)[]) {
      const t = base[key].clone()
      t.wrapS = t.wrapT = RepeatWrapping
      t.repeat.set(rx, ry)
      t.anisotropy = 8
      if (key === 'map') t.colorSpace = SRGBColorSpace
      t.needsUpdate = true
      out[key] = t
    }
    return out
  }, [base, rx, ry])
}

export function preloadPbr() {
  for (const n of PBR_SETS) {
    for (const m of ['color', 'normal', 'roughness', 'ao']) useTexture.preload(url(n, m))
  }
}
