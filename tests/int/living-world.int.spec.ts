import { describe, it, expect, vi, afterEach, beforeAll, afterAll } from 'vitest'
import { getPayload, type Payload } from 'payload'
import config from '@payload-config'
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
import { sampleEnvironmentalWind } from '../../src/lib/living-world/windModel'
import {
  PUBLIC_CATEGORY_RULES,
  resolvePaperWorldCompositions,
} from '../../src/lib/editorial-sections'
import {
  getPaperWorldCandidates,
  getPostBySlug,
  normalizePersianQuery,
  searchPublishedPosts,
} from '../../src/lib/cms'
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

describe('BANLOG Stage 1.6 — Tehran Real Day/Night Cycle & Wind Model', () => {
  it('computes astronomically realistic Tehran sunrise & sunset for summer vs winter', () => {
    const summerSolstice = computeTehranSunriseSunset(172)
    const winterSolstice = computeTehranSunriseSunset(355)
    expect(summerSolstice.sunriseHour).toBeGreaterThan(4.3)
    expect(summerSolstice.sunriseHour).toBeLessThan(5.6)
    expect(summerSolstice.sunsetHour).toBeGreaterThan(18.8)
    expect(summerSolstice.sunsetHour).toBeLessThan(20.1)

    expect(winterSolstice.sunriseHour).toBeGreaterThan(6.6)
    expect(winterSolstice.sunriseHour).toBeLessThan(7.6)
    expect(winterSolstice.sunsetHour).toBeGreaterThan(16.4)
    expect(winterSolstice.sunsetHour).toBeLessThan(17.5)
    expect(summerSolstice.sunsetHour - summerSolstice.sunriseHour).toBeGreaterThan(
      winterSolstice.sunsetHour - winterSolstice.sunriseHour + 3.5,
    )
  })

  it('produces valid normalized blend weights across all 10 phases including midnight boundary', () => {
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

    // Midnight boundary crossing check (23:59 -> 00:01 Tehran time)
    const beforeMidnight = computeTehranSolarState(new Date('2026-12-28T20:29:00.000Z'))
    const afterMidnight = computeTehranSolarState(new Date('2026-12-28T20:31:00.000Z'))
    expect(beforeMidnight.phase).toBe('midnight')
    expect(afterMidnight.phase).toBe('midnight')
    expect(Math.abs(beforeMidnight.nightWeight - afterMidnight.nightWeight)).toBeLessThan(0.05)

    // Shared environmental wind bounds check
    const w = sampleEnvironmentalWind(12.5, 0.4)
    expect(w.forceX).toBeGreaterThanOrEqual(-1)
    expect(w.forceX).toBeLessThanOrEqual(1)
    expect(w.gust).toBeGreaterThanOrEqual(0)
    expect(w.gust).toBeLessThanOrEqual(1)
  })

  it('parses preview query aliases safely', () => {
    expect(resolvePhaseFromQuery('day')).toBe('midday')
    expect(resolvePhaseFromQuery('sunrise')).toBe('sunrise')
    expect(resolvePhaseFromQuery('sunset')).toBe('sunset')
    expect(resolvePhaseFromQuery('midnight')).toBe('midnight')
    expect(resolvePhaseFromQuery('invalid-phase')).toBeNull()
  })
})

describe('BANLOG Stage 1.6 — Persian Calendar Seasonal Engine', () => {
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

describe('BANLOG Stage 1.6 — EnvironmentalEventScheduler', () => {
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

describe('BANLOG Stage 1.6 — Isolated CMS Fixtures, Category Correctness & Older Featured Placement', () => {
  let payload: Payload
  const runTag = `s16fix-${Date.now()}`
  const createdIds: (string | number)[] = []

  const slugGaming = `${runTag}-gaming`
  const slugCinema = `${runTag}-cinema`
  const slugTech = `${runTag}-tech`
  const slugMulti = `${runTag}-multi`
  const slugUnrelated = `${runTag}-unrelated`
  const slugDraft = `${runTag}-draft`
  const slugOldPinned = `${runTag}-old-pinned`

  beforeAll(async () => {
    payload = await getPayload({ config })

    const createFixture = async (data: Record<string, unknown>) => {
      const doc = await payload.create({
        collection: 'posts',
        data: data as never,
        overrideAccess: true,
      })
      createdIds.push(doc.id)
      return doc
    }

    // 1. Older manually featured & explicitly pinned article (published in 2024, outside first 12 recent posts!)
    await createFixture({
      title: `گزارش تاریخی فضا و هوش مصنوعی ${runTag}`,
      slug: slugOldPinned,
      zone: 'owl-tower',
      format: 'deep-analysis',
      featured: true,
      excerpt: `پژوهش عمیق ${runTag}`,
      tags: [{ tag: 'slot:astronaut' }, { tag: 'فضا' }, { tag: runTag }],
      publishedAt: '2024-01-10T10:00:00.000Z',
      _status: 'published',
    })

    // 2. Gaming article
    await createFixture({
      title: `بررسی کنسول گیمینگ دستی جدید ${runTag}`,
      slug: slugGaming,
      zone: 'explorers-camp',
      format: 'article',
      excerpt: `گزارش اختصاصی دنیای بازی ${runTag}`,
      tags: [{ tag: 'گیمینگ' }, { tag: runTag }],
      publishedAt: '2026-12-28T12:00:00.000Z',
      _status: 'published',
    })

    // 3. Cinema article
    await createFixture({
      title: `نقد فیلم علمی‌تخیلی و کارگردانی سینما ${runTag}`,
      slug: slugCinema,
      zone: 'observatory',
      format: 'deep-analysis',
      excerpt: `تحلیل سینمایی ${runTag}`,
      tags: [{ tag: 'سینما' }, { tag: runTag }],
      publishedAt: '2026-12-28T13:00:00.000Z',
      _status: 'published',
    })

    // 4. Tech article
    await createFixture({
      title: `معماری تراشه پردازنده و نمایشگر OLED ${runTag}`,
      slug: slugTech,
      zone: 'owl-tower',
      format: 'article',
      excerpt: `خبر فناوری ${runTag}`,
      tags: [{ tag: 'فناوری' }, { tag: runTag }],
      publishedAt: '2026-12-28T14:00:00.000Z',
      _status: 'published',
    })

    // 5. Multi-category article (gaming + tech)
    await createFixture({
      title: `پردازنده گرافیکی جدید برای بازی و لپ‌تاپ گیمینگ ${runTag}`,
      slug: slugMulti,
      zone: 'owl-tower',
      format: 'article',
      excerpt: `تلفیق سخت‌افزار و گیمینگ ${runTag}`,
      tags: [{ tag: 'گیمینگ' }, { tag: 'فناوری' }, { tag: runTag }],
      publishedAt: '2026-12-28T15:00:00.000Z',
      _status: 'published',
    })

    // 6. Unrelated published article
    await createFixture({
      title: `یادداشت اداری درباره مقررات عمومی ${runTag}`,
      slug: slugUnrelated,
      zone: 'owl-tower',
      format: 'article',
      excerpt: `متن عمومی بدون کلیدواژه تخصصی ${runTag}`,
      tags: [{ tag: runTag }],
      publishedAt: '2026-12-28T16:00:00.000Z',
      _status: 'published',
    })

    // 7. Draft article (must NEVER appear in public queries)
    await createFixture({
      title: `پیش‌نویس محرمانه بازی و سینما و فناوری ${runTag}`,
      slug: slugDraft,
      zone: 'owl-tower',
      format: 'article',
      featured: true,
      excerpt: `این پیش‌نویس نباید منتشر شود ${runTag}`,
      tags: [{ tag: 'گیمینگ' }, { tag: 'سینما' }, { tag: 'فناوری' }, { tag: 'slot:whale' }, { tag: runTag }],
      publishedAt: '2026-12-29T10:00:00.000Z',
      _status: 'draft',
    })

    // 8. 14 newer non-featured filler posts to push `slugOldPinned` well past index 12
    for (let i = 0; i < 14; i++) {
      await createFixture({
        title: `یادداشت روزانه شماره ${i + 1} ${runTag}`,
        slug: `${runTag}-filler-${i + 1}`,
        zone: 'owl-tower',
        format: 'article',
        featured: false,
        excerpt: `مطلب روزمره ${runTag}`,
        tags: [{ tag: runTag }],
        publishedAt: new Date(Date.UTC(2026, 11, 29, 0, i + 1, 0)).toISOString(),
        _status: 'published',
      })
    }
  }, 45000)

  afterAll(async () => {
    for (const id of createdIds) {
      await payload.delete({ collection: 'posts', id, overrideAccess: true }).catch(() => {})
    }
  }, 30000)

  it('proves exact category inclusion and exclusion (gaming, cinema, tech, multi, unrelated, draft)', async () => {
    expect(normalizePersianQuery('  بازي  كاميپوتري ')).toBe('بازی کامیپوتری')

    const gamingRes = await searchPublishedPosts({
      keywords: PUBLIC_CATEGORY_RULES.gaming.keywords,
      query: runTag,
      limit: 50,
    })
    expect(gamingRes.dbError).toBe(false)
    const gamingSlugs = gamingRes.docs.map((d) => d.slug)
    expect(gamingSlugs).toContain(slugGaming)
    expect(gamingSlugs).toContain(slugMulti)
    expect(gamingSlugs).not.toContain(slugCinema)
    expect(gamingSlugs).not.toContain(slugUnrelated)
    expect(gamingSlugs).not.toContain(slugDraft)

    const cinemaRes = await searchPublishedPosts({
      keywords: PUBLIC_CATEGORY_RULES.cinema.keywords,
      query: runTag,
      limit: 50,
    })
    expect(cinemaRes.dbError).toBe(false)
    const cinemaSlugs = cinemaRes.docs.map((d) => d.slug)
    expect(cinemaSlugs).toContain(slugCinema)
    expect(cinemaSlugs).not.toContain(slugGaming)
    expect(cinemaSlugs).not.toContain(slugTech)
    expect(cinemaSlugs).not.toContain(slugDraft)

    const techRes = await searchPublishedPosts({
      keywords: PUBLIC_CATEGORY_RULES.tech.keywords,
      query: runTag,
      limit: 50,
    })
    expect(techRes.dbError).toBe(false)
    const techSlugs = techRes.docs.map((d) => d.slug)
    expect(techSlugs).toContain(slugTech)
    expect(techSlugs).toContain(slugMulti)
    expect(techSlugs).not.toContain(slugCinema)
    expect(techSlugs).not.toContain(slugUnrelated)
    expect(techSlugs).not.toContain(slugDraft)

    // Empty category/query behavior
    const emptyRes = await searchPublishedPosts({ query: `${runTag}-nonexistent-xyz`, limit: 10 })
    expect(emptyRes.dbError).toBe(false)
    expect(emptyRes.docs).toHaveLength(0)

    // Direct article lookup rejects drafts & resolves published posts safely
    expect(await getPostBySlug(slugDraft)).toBeNull()
    const publishedLookup = await getPostBySlug(slugCinema)
    expect(publishedLookup?.post.slug).toBe(slugCinema)
  })

  it('places an older manually pinned/featured article outside the first 12 recent posts with zero duplicates or drafts', async () => {
    const candidates = await getPaperWorldCandidates()
    const candidateSlugs = candidates.map((c) => c.slug)
    // Proves DB-level query finds the 2024 pinned article despite 14+ newer 2026 posts
    expect(candidateSlugs).toContain(slugOldPinned)
    // Proves drafts are strictly excluded
    expect(candidateSlugs).not.toContain(slugDraft)

    const compositions = resolvePaperWorldCompositions(candidates)
    expect(compositions.length).toBeGreaterThanOrEqual(1)
    expect(compositions.length).toBeLessThanOrEqual(3)

    // No duplicate post placements
    const uniquePostIds = new Set(compositions.map((c) => String(c.post.id)))
    expect(uniquePostIds.size).toBe(compositions.length)

    // Explicit `slot:astronaut` tag binds the older article with matchReason='explicit'
    const astro = compositions.find((c) => c.templateId === 'astronaut-visor')
    expect(astro?.post.slug).toBe(slugOldPinned)
    expect(astro?.matchReason).toBe('explicit')
  })

  it('falls back cleanly to neutral-manuscript when articles have no thematic match', () => {
    const unrelatedOnly = [
      makePost({ id: '99', title: 'یادداشت کوتاه تحریریه درباره قوانین جدید', slug: 'editorial-note' }),
    ]
    const neutralComps = resolvePaperWorldCompositions(unrelatedOnly)
    expect(neutralComps).toHaveLength(1)
    expect(neutralComps[0].templateId).toBe('neutral-manuscript')
    expect(neutralComps[0].matchReason).toBe('neutral-fallback')
    expect(neutralComps[0].sculptureSrc).toBeNull()
    expect(resolvePaperWorldCompositions([])).toHaveLength(0)
  })
})
