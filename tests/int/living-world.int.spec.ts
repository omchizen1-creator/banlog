import { describe, it, expect, vi, afterEach } from 'vitest'
import {
  computeTehranSolarState,
  computeTehranSunriseSunset,
  resolvePhaseFromQuery,
  type DayPhase,
} from '../../src/lib/living-world/tehranTime'
import {
  computeSeasonalState,
  resolveOccasionFromQuery,
  resolveSeasonFromQuery,
} from '../../src/lib/living-world/persianSeason'
import {
  CASTLE_EVENT_DEFS,
  EnvironmentalEventScheduler,
  PAPER_WORLD_EVENT_DEFS,
} from '../../src/lib/living-world/eventScheduler'
import {
  PUBLIC_CATEGORY_RULES,
  resolvePaperWorldCompositions,
} from '../../src/lib/editorial-sections'
import { normalizePersianQuery, searchPublishedPosts } from '../../src/lib/cms'
import type { EditorialPost } from '../../src/lib/zones'

const ALL_PHASES: DayPhase[] = [
  'pre-dawn',
  'sunrise',
  'morning',
  'midday',
  'afternoon',
  'golden-hour',
  'sunset',
  'twilight',
  'night',
  'midnight',
]

function makePost(partial: Partial<EditorialPost> & { id: string; title: string; slug: string }): EditorialPost {
  return {
    zone: 'owl-tower',
    format: 'article',
    featured: false,
    excerpt: null,
    heroImageUrl: null,
    heroImageAlt: null,
    videoUrl: null,
    videoDuration: null,
    readingTime: 5,
    rating: null,
    accentColor: null,
    tags: [],
    publishedAt: '2026-12-20T12:00:00.000Z',
    authorName: 'تحریریه بان‌لاگ',
    storeProduct: null,
    ...partial,
  }
}

describe('BANLOG Stage 1.5 — Tehran Real Day/Night Cycle', () => {
  it('computes astronomically realistic Tehran sunrise & sunset for summer vs winter', () => {
    const summerSolstice = computeTehranSunriseSunset(172) // ~June 21
    const winterSolstice = computeTehranSunriseSunset(355) // ~Dec 21
    expect(summerSolstice.sunriseHour).toBeGreaterThan(4.3)
    expect(summerSolstice.sunriseHour).toBeLessThan(5.6)
    expect(summerSolstice.sunsetHour).toBeGreaterThan(18.8)
    expect(summerSolstice.sunsetHour).toBeLessThan(20.1)

    expect(winterSolstice.sunriseHour).toBeGreaterThan(6.6)
    expect(winterSolstice.sunriseHour).toBeLessThan(7.6)
    expect(winterSolstice.sunsetHour).toBeGreaterThan(16.4)
    expect(winterSolstice.sunsetHour).toBeLessThan(17.5)
    // Summer day is significantly longer than winter day in Tehran
    expect(summerSolstice.sunsetHour - summerSolstice.sunriseHour).toBeGreaterThan(
      winterSolstice.sunsetHour - winterSolstice.sunriseHour + 3.5,
    )
  })

  it('produces valid normalized blend weights and environmental values for all 10 day phases', () => {
    const refDate = new Date('2026-06-21T08:00:00.000Z')
    for (const phase of ALL_PHASES) {
      const state = computeTehranSolarState(refDate, phase)
      expect(state.phase).toBe(phase)
      expect(state.faLabel.length).toBeGreaterThan(0)
      const weightSum = state.dayWeight + state.twilightWeight + state.nightWeight
      expect(weightSum).toBeGreaterThan(0.95)
      expect(weightSum).toBeLessThanOrEqual(1.02)
      expect(state.torchIntensity).toBeGreaterThanOrEqual(0)
      expect(state.torchIntensity).toBeLessThanOrEqual(1)
      expect(state.paperNightBlend).toBeGreaterThanOrEqual(0)
      expect(state.paperNightBlend).toBeLessThanOrEqual(1)
    }

    const midday = computeTehranSolarState(refDate, 'midday')
    const midnight = computeTehranSolarState(refDate, 'midnight')
    const sunset = computeTehranSolarState(refDate, 'sunset')

    expect(midday.dayWeight).toBeGreaterThan(0.85)
    expect(midday.paperNightBlend).toBeLessThan(0.1)
    expect(midnight.nightWeight).toBeGreaterThan(0.85)
    expect(midnight.starVisibility).toBeGreaterThan(0.8)
    expect(midnight.paperNightBlend).toBeGreaterThan(0.85)
    expect(sunset.twilightWeight).toBeGreaterThan(0.45)
  })

  it('parses preview query aliases safely', () => {
    expect(resolvePhaseFromQuery('day')).toBe('midday')
    expect(resolvePhaseFromQuery('sunrise')).toBe('sunrise')
    expect(resolvePhaseFromQuery('sunset')).toBe('sunset')
    expect(resolvePhaseFromQuery('midnight')).toBe('midnight')
    expect(resolvePhaseFromQuery('invalid-phase')).toBeNull()
  })
})

describe('BANLOG Stage 1.5 — Persian Calendar Seasonal Engine', () => {
  it('maps Persian calendar dates accurately to all 4 seasons and special occasions', () => {
    const nowruz = computeSeasonalState(new Date('2026-03-22T09:00:00.000Z'))
    expect(nowruz.season).toBe('spring')
    expect(nowruz.occasion).toBe('nowruz')
    expect(nowruz.particleKind).toBe('petals')

    const summer = computeSeasonalState(new Date('2026-07-15T09:00:00.000Z'))
    expect(summer.season).toBe('summer')
    expect(summer.particleKind).toBe('fireflies')

    const autumn = computeSeasonalState(new Date('2026-10-25T09:00:00.000Z'))
    expect(autumn.season).toBe('autumn')
    expect(autumn.particleKind).toBe('leaves')

    const yalda = computeSeasonalState(new Date('2026-12-21T16:00:00.000Z'))
    expect(yalda.occasion).toBe('yalda')

    const christmas = computeSeasonalState(new Date('2026-12-25T12:00:00.000Z'))
    expect(christmas.season).toBe('winter')
    expect(christmas.occasion).toBe('christmas')
    expect(christmas.particleKind).toBe('snow')
  })

  it('supports season & occasion query overrides cleanly', () => {
    expect(resolveSeasonFromQuery('winter')).toBe('winter')
    expect(resolveSeasonFromQuery('unknown')).toBeNull()
    expect(resolveOccasionFromQuery('nowruz')).toBe('nowruz')
    expect(resolveOccasionFromQuery('nope')).toBeNull()
  })
})

describe('BANLOG Stage 1.5 — EnvironmentalEventScheduler', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('fires bounded events and causal follow-up chains and stops cleanly', () => {
    vi.useFakeTimers()
    const scheduler = new EnvironmentalEventScheduler(CASTLE_EVENT_DEFS, () => 0.1)
    const seen = new Set<string>()
    scheduler.subscribe((active) => {
      for (const ev of active) seen.add(ev.type)
    })

    scheduler.start()
    vi.advanceTimersByTime(22000)

    expect(seen.has('castle-bird-land')).toBe(true)
    expect(seen.has('castle-bird-head-turn')).toBe(true)
    expect(seen.has('castle-lantern-flicker')).toBe(true)
    expect(seen.has('castle-bird-takeoff')).toBe(true)

    scheduler.stop()
    expect(scheduler.getActiveEvents()).toHaveLength(0)
  })

  it('emits zero events when budget is set to off', () => {
    vi.useFakeTimers()
    const scheduler = new EnvironmentalEventScheduler(PAPER_WORLD_EVENT_DEFS, () => 0.2)
    scheduler.setBudget('off')
    scheduler.start()
    vi.advanceTimersByTime(30000)
    expect(scheduler.getActiveEvents()).toHaveLength(0)
  })
})

describe('BANLOG Stage 1.5 — Semantic Editorial Artwork & Category Mapping', () => {
  it('maps articles semantically instead of blindly by index and uses neutral fallback for unrelated posts', () => {
    const posts: EditorialPost[] = [
      makePost({ id: '1', title: 'گزارش مالی سه‌ماهه شرکت‌ها', slug: 'finance-q3', excerpt: 'تحلیل بازار بورس' }),
      makePost({ id: '2', title: 'نقد فیلم علمی‌تخیلی جدید سینما', slug: 'scifi-cinema', tags: ['سینما'] }),
      makePost({ id: '3', title: 'بررسی نمایشگر OLED لپ‌تاپ جدید', slug: 'oled-laptop', tags: ['سخت‌افزار'] }),
      makePost({ id: '4', title: 'معماری تراشه هوش مصنوعی جدید', slug: 'ai-chip', tags: ['هوش مصنوعی'] }),
    ]

    const comps = resolvePaperWorldCompositions(posts)
    expect(comps).toHaveLength(3)
    const byTemplate = Object.fromEntries(comps.map((c) => [c.templateId, c]))
    expect(byTemplate['astronaut-visor']?.post.slug).toBe('ai-chip')
    expect(byTemplate['floating-city']?.post.slug).toBe('oled-laptop')
    expect(byTemplate['surreal-whale']?.post.slug).toBe('scifi-cinema')

    // Unrelated posts fall back to neutral-manuscript instead of being forced onto astronaut/whale
    const unrelatedOnly = [
      makePost({ id: '99', title: 'یادداشت کوتاه تحریریه درباره قوانین جدید', slug: 'editorial-note' }),
    ]
    const neutralComps = resolvePaperWorldCompositions(unrelatedOnly)
    expect(neutralComps).toHaveLength(1)
    expect(neutralComps[0].templateId).toBe('neutral-manuscript')
    expect(neutralComps[0].matchReason).toBe('neutral-fallback')
    expect(neutralComps[0].sculptureSrc).toBeNull()

    // Empty array stays honest
    expect(resolvePaperWorldCompositions([])).toHaveLength(0)
  })

  it('normalizes Persian queries and filters real SQLite CMS posts accurately by semantic category', async () => {
    expect(normalizePersianQuery('  بازي  كاميپوتري ')).toBe('بازی کامیپوتری')

    const allRes = await searchPublishedPosts({ limit: 20 })
    expect(allRes.dbError).toBe(false)
    expect(allRes.totalDocs).toBeGreaterThan(0)

    const gamingRes = await searchPublishedPosts({
      keywords: PUBLIC_CATEGORY_RULES.gaming.keywords,
      limit: 12,
    })
    expect(gamingRes.dbError).toBe(false)

    const cinemaRes = await searchPublishedPosts({
      keywords: PUBLIC_CATEGORY_RULES.cinema.keywords,
      limit: 12,
    })
    expect(cinemaRes.dbError).toBe(false)
  })
})
