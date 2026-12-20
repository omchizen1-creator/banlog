'use client'

import { useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { COLORS, MODELS } from '../scene.config'
import { prepareModel } from '../lib/prepareModel'

/** Real lantern asset with its glass panes pushed into HDR so Bloom catches them. */
export function Lantern({ tone }: { tone: 'amber' | 'emerald' }) {
  const gltf = useGLTF(MODELS.lantern.url)
  const scene = useMemo(() => {
    const s = prepareModel(gltf.scene, { shadows: false })
    s.traverse((o) => {
      const m = (o as { material?: { name?: string; emissive?: { set: (c: string) => void }; emissiveIntensity?: number } }).material
      if (m?.emissive && /glass|light|flame|candle|emiss/i.test(`${m.name ?? ''} ${o.name}`)) {
        m.emissive.set(tone === 'amber' ? COLORS.amber : COLORS.emerald)
        m.emissiveIntensity = 6
      }
    })
    return s
  }, [gltf.scene, tone])
  return <primitive object={scene} scale={1.6} />
}

import assetsStatus from '../../generated/assets-status.json'

if (assetsStatus.lantern) {
  useGLTF.preload(MODELS.lantern.url)
}
