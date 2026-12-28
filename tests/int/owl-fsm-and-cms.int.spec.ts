import { describe, expect, it } from 'vitest'
import {
  clampGaze,
  computeCastleOwlTargets,
  computeNaturalBlink,
  computePaperWorldOwlTargets,
  createInitialBlendedPose,
  stepBlendedOwlPose,
  type OwlState,
} from '@/experience/owl/owlStateMachine'
import { resolvePaperWorldCompositions } from '@/lib/editorial-sections'
import { getHomeEditorialBundle, normalizePersianQuery, searchPublishedPosts } from '@/lib/cms'

describe('BANLOG Owl Character State Machine', () => {
  it('progresses through all castle entrance states from SLEEPING to paper-fold origami metamorphosis', () => {
    const s0 = computeCastleOwlTargets(0.0, 0, 0, false)
    const sRest = computeCastleOwlTargets(0.0, 0, 12, false)
    const sWake = computeCastleOwlTargets(0.05, 0.2, 0, false)
    const sObs = computeCastleOwlTargets(0.12, 0.1, 0, false)
    const sPrep = computeCastleOwlTargets(0.18, 0.2, 0, false)
    const sTakeoff = computeCastleOwlTargets(0.25, 0.3, 0, false)
    const sFly = computeCastleOwlTargets(0.42, 0.5, 0, false)
    const sGlide = computeCastleOwlTargets(0.65, 0.2, 0, false)
    const sMorph = computeCastleOwlTargets(0.95, 0.2, 0, false)

    expect(s0.state).toBe<OwlState>('SLEEPING')
    expect(s0.eyeOpen).toBeLessThan(0.1)
    expect(sRest.state).toBe<OwlState>('RESTING')
    expect(sWake.state).toBe<OwlState>('AWAKENING')
    expect(sWake.eyeOpen).toBeGreaterThan(0.3)
    expect(sObs.state).toBe<OwlState>('OBSERVING')
    expect(sPrep.state).toBe<OwlState>('PREPARING_FLIGHT')
    expect(sPrep.crouchY).toBeLessThan(0)
    expect(sTakeoff.state).toBe<OwlState>('TAKING_OFF')
    expect(sTakeoff.flapFreq).toBeGreaterThan(4)
    expect(sFly.state).toBe<OwlState>('FLYING')
    expect(sGlide.state).toBe<OwlState>('GLIDING')
    expect(sMorph.state).toBe<OwlState>('APPROACHING')
    expect(sMorph.origamiMorph).toBeGreaterThan(0.8)
  })

  it('covers Paper World Origami Owl landing, perching, story-hover curiosity, and ribbon hopping', () => {
    const approach = computePaperWorldOwlTargets({
      entryProgress: 0.3,
      hopProgress: 1,
      isCurious: false,
      idleSeconds: 0,
      reducedMotion: false,
    })
    const landing = computePaperWorldOwlTargets({
      entryProgress: 0.75,
      hopProgress: 1,
      isCurious: false,
      idleSeconds: 0,
      reducedMotion: false,
    })
    const perched = computePaperWorldOwlTargets({
      entryProgress: 1,
      hopProgress: 1,
      isCurious: false,
      idleSeconds: 2,
      reducedMotion: false,
    })
    const curious = computePaperWorldOwlTargets({
      entryProgress: 1,
      hopProgress: 1,
      isCurious: true,
      idleSeconds: 0,
      reducedMotion: false,
    })
    const resting = computePaperWorldOwlTargets({
      entryProgress: 1,
      hopProgress: 1,
      isCurious: false,
      idleSeconds: 15,
      reducedMotion: false,
    })

    expect(approach.state).toBe('APPROACHING')
    expect(approach.origamiMorph).toBe(1)
    expect(landing.state).toBe('LANDING')
    expect(perched.state).toBe('PERCHED')
    expect(curious.state).toBe('CURIOUS')
    expect(curious.headTilt).toBeGreaterThan(0.2)
    expect(resting.state).toBe('RESTING')
  })

  it('clamps gaze within natural anatomical limits, blinks periodically, and blends smoothly on rapid reversals', () => {
    const g = clampGaze(10, -10)
    expect(Math.abs(g.yaw)).toBeLessThanOrEqual(0.6)
    expect(Math.abs(g.pitch)).toBeLessThanOrEqual(0.3)

    expect(computeNaturalBlink(3.96, 1)).toBeLessThan(0.2)
    expect(computeNaturalBlink(1.0, 1)).toBe(1)

    const pose = createInitialBlendedPose(0)
    const flying = computeCastleOwlTargets(0.45, 0.8, 0, false)
    stepBlendedOwlPose(pose, flying, g, 0.016, 1.2)
    expect(pose.wingSpread).toBeGreaterThan(0.1)
    expect(pose.wingSpread).toBeLessThan(flying.wingSpread) // smooth damping, no abrupt snap
  })
})

describe('Public Editorial Data Layer & Reusable Paper World Bindings', () => {
  it('normalizes Arabic/Persian Yeh and Kaf for search queries', () => {
    expect(normalizePersianQuery('  كيفيت   بازي‌هاي  جديد ')).toBe('کیفیت بازی‌های جدید')
  })

  it('never fabricates Paper World compositions when CMS returns zero posts', () => {
    expect(resolvePaperWorldCompositions([])).toEqual([])
  })

  it('loads genuine published CMS posts from SQLite and binds them into Paper World compositions', async () => {
    const bundle = await getHomeEditorialBundle()
    expect(bundle.dbError).toBe(false)
    expect(bundle.allPosts.length).toBeGreaterThanOrEqual(3)

    const compositions = resolvePaperWorldCompositions(bundle.paperWorldStories)
    expect(compositions.length).toBe(3)
    expect(compositions[0].templateId).toBe('astronaut-visor')
    expect(compositions[1].templateId).toBe('floating-city')
    expect(compositions[2].templateId).toBe('surreal-whale')
    expect(compositions[0].post.slug.length).toBeGreaterThan(0)

    const searchRes = await searchPublishedPosts({ query: 'هوش مصنوعی', limit: 5 })
    expect(searchRes.dbError).toBe(false)
    expect(searchRes.docs.length).toBeGreaterThan(0)
  })
})
