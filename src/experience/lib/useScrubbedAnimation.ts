import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { AnimationClip, AnimationMixer, LoopOnce, Object3D } from 'three'
import { useScrollStore } from '../../scroll/store'

/**
 * Scrubs every clip of a model against a window of the scroll journey
 * (e.g. a gate that opens exactly while the camera approaches it).
 */
export function useScrubbedAnimation(clips: AnimationClip[], root: Object3D, window: [number, number]) {
  const mixer = useMemo(() => new AnimationMixer(root), [root])

  useEffect(() => {
    clips.forEach((clip) => {
      const action = mixer.clipAction(clip)
      action.setLoop(LoopOnce, 1)
      action.clampWhenFinished = true
      action.play()
      action.paused = true
    })
    return () => {
      mixer.stopAllAction()
    }
  }, [clips, mixer])

  useFrame(() => {
    if (!clips.length) return
    const p = useScrollStore.getState().progress
    const t = Math.min(1, Math.max(0, (p - window[0]) / (window[1] - window[0])))
    const duration = Math.max(...clips.map((c) => c.duration))
    mixer.setTime(t * duration * 0.999)
  })
}

/** Plays looping clips (wing flaps etc.) */
export function useLoopingAnimation(clips: AnimationClip[], root: Object3D, speed = 1) {
  const mixer = useMemo(() => new AnimationMixer(root), [root])
  useEffect(() => {
    clips.forEach((c) => mixer.clipAction(c).setEffectiveTimeScale(speed).play())
    return () => {
      mixer.stopAllAction()
    }
  }, [clips, mixer, speed])
  useFrame((_, dt) => mixer.update(dt))
}
