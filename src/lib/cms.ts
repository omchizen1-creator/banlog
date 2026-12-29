import { getPayload, type Where } from 'payload'
import config from '@payload-config'
import {
  DEFAULT_SITE_CONFIG,
  type ContentFormat,
  type EditorialPost,
  type SiteConfig,
  type ZoneId,
} from './zones'

function mapDoc(d: Record<string, unknown>): EditorialPost {
  const hero = d.heroImage && typeof d.heroImage === 'object' ? (d.heroImage as Record<string, unknown>) : null
  const author = d.author && typeof d.author === 'object' ? (d.author as Record<string, unknown>) : null
  const rawTags = Array.isArray(d.tags) ? d.tags : []
  const store = d.storeProduct && typeof d.storeProduct === 'object' ? (d.storeProduct as Record<string, unknown>) : null

  return {
    id: d.id as string | number,
    title: String(d.title ?? ''),
    slug: String(d.slug ?? d.id ?? ''),
    zone: (d.zone as ZoneId) || 'owl-tower',
    format: (d.format as ContentFormat) || 'article',
    featured: Boolean(d.featured),
    excerpt: (d.excerpt as string | null) ?? null,
    heroImageUrl: hero ? String(hero.url ?? '') || null : null,
    heroImageAlt: hero ? String(hero.alt ?? d.title ?? '') : null,
    videoUrl: (d.videoUrl as string | null) ?? null,
    videoDuration: (d.videoDuration as string | null) ?? null,
    readingTime: typeof d.readingTime === 'number' ? d.readingTime : 4,
    rating: typeof d.rating === 'number' ? d.rating : null,
    accentColor: (d.accentColor as string | null) ?? null,
    tags: rawTags
      .map((t) => (t && typeof t === 'object' ? String((t as Record<string, unknown>).tag ?? '') : ''))
      .filter(Boolean),
    publishedAt: (d.publishedAt as string | null) ?? null,
    authorName: author ? String(author.name || author.email || 'تحریریه بان‌لاگ') : 'تحریریه بان‌لاگ',
    storeProduct: store
      ? {
          enabled: Boolean(store.enabled),
          productName: (store.productName as string | null) ?? null,
          productPrice: (store.productPrice as string | null) ?? null,
          productUrl: (store.productUrl as string | null) ?? null,
        }
      : null,
  }
}

export async function getSiteSettings(): Promise<SiteConfig> {
  try {
    const payload = await getPayload({ config })
    const g = (await payload.findGlobal({ slug: 'site-settings' })) as unknown as Record<string, unknown>
    return {
      siteName: String(g.siteName || DEFAULT_SITE_CONFIG.siteName),
      tagline: String(g.tagline || DEFAULT_SITE_CONFIG.tagline),
      brandEmerald: String(g.brandEmerald || DEFAULT_SITE_CONFIG.brandEmerald),
      brandAmber: String(g.brandAmber || DEFAULT_SITE_CONFIG.brandAmber),
      storeName: String(g.storeName || DEFAULT_SITE_CONFIG.storeName),
      storeUrl: String(g.storeUrl || DEFAULT_SITE_CONFIG.storeUrl),
      storeCtaLabel: String(g.storeCtaLabel || DEFAULT_SITE_CONFIG.storeCtaLabel),
      instagram: String(g.instagram || DEFAULT_SITE_CONFIG.instagram),
      youtube: String(g.youtube || DEFAULT_SITE_CONFIG.youtube),
      aparat: String(g.aparat || DEFAULT_SITE_CONFIG.aparat),
      telegram: String(g.telegram || DEFAULT_SITE_CONFIG.telegram),
    }
  } catch (err) {
    console.error('[banlog/cms] Failed to load site-settings:', err)
    return DEFAULT_SITE_CONFIG
  }
}

/**
 * Fetches genuine published posts directly from Payload CMS.
 * Never silently substitutes invented/demo posts when the database is empty or errors.
 */
export async function getPublishedPosts(limit = 30): Promise<EditorialPost[]> {
  try {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'posts',
      where: { _status: { equals: 'published' } },
      sort: '-publishedAt',
      limit,
      depth: 1,
    })
    return docs.map((d) => mapDoc(d as unknown as Record<string, unknown>))
  } catch (err) {
    console.error('[banlog/cms] Failed to query published posts:', err)
    return []
  }
}

/**
 * Persian-friendly search normalization (unifies Arabic/Persian Yeh & Kaf and trims whitespace).
 */
export function normalizePersianQuery(input: string): string {
  return input
    .trim()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/ۀ/g, 'ه')
    .replace(/\s+/g, ' ')
}

export async function searchPublishedPosts({
  zone,
  query,
  format,
  keywords,
  limit = 24,
  page = 1,
}: {
  zone?: ZoneId
  query?: string
  format?: ContentFormat
  keywords?: string[]
  limit?: number
  page?: number
}): Promise<{ docs: EditorialPost[]; totalDocs: number; totalPages: number; page: number; dbError: boolean }> {
  try {
    const payload = await getPayload({ config })
    const conditions: Where[] = [{ _status: { equals: 'published' } }]
    if (zone) conditions.push({ zone: { equals: zone } })
    if (format) conditions.push({ format: { equals: format } })
    if (keywords && keywords.length > 0) {
      const kwOr: Where[] = []
      for (const rawKw of keywords) {
        const kw = normalizePersianQuery(rawKw)
        if (!kw) continue
        kwOr.push({ title: { like: kw } }, { excerpt: { like: kw } }, { 'tags.tag': { like: kw } })
      }
      if (kwOr.length > 0) {
        conditions.push({ or: kwOr })
      }
    }
    if (query && query.trim()) {
      const q = normalizePersianQuery(query)
      conditions.push({
        or: [{ title: { like: q } }, { excerpt: { like: q } }, { 'tags.tag': { like: q } }],
      })
    }
    const res = await payload.find({
      collection: 'posts',
      where: { and: conditions },
      sort: '-publishedAt',
      limit,
      page,
      depth: 1,
    })
    return {
      docs: res.docs.map((d) => mapDoc(d as unknown as Record<string, unknown>)),
      totalDocs: res.totalDocs,
      totalPages: res.totalPages,
      page: res.page ?? page,
      dbError: false,
    }
  } catch (err) {
    console.error('[banlog/cms] searchPublishedPosts failed:', err)
    return { docs: [], totalDocs: 0, totalPages: 1, page, dbError: true }
  }
}

export async function getPostBySlug(slug: string): Promise<{
  post: EditorialPost
  richContent: unknown
} | null> {
  const decoded = decodeURIComponent(slug)
  try {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'posts',
      where: { and: [{ slug: { equals: decoded } }, { _status: { equals: 'published' } }] },
      limit: 1,
      depth: 1,
    })
    if (docs[0]) {
      const doc = docs[0] as unknown as Record<string, unknown>
      return { post: mapDoc(doc), richContent: doc.content ?? null }
    }
    return null
  } catch (err) {
    console.error('[banlog/cms] getPostBySlug failed:', err)
    return null
  }
}

/**
 * Indexed database-level candidate loader for Section 02 («جهانِ بین سطرها»).
 * Queries explicitly pinned slot posts (`slot:*`) and `featured` published posts directly
 * from the database so older manually featured articles are never hidden by recent posts,
 * without ever loading the full archive into memory.
 */
export async function getPaperWorldCandidates(fallbackRecent?: EditorialPost[]): Promise<EditorialPost[]> {
  try {
    const payload = await getPayload({ config })
    const [pinnedRes, featuredRes] = await Promise.all([
      payload.find({
        collection: 'posts',
        where: {
          and: [
            { _status: { equals: 'published' } },
            {
              or: [
                { 'tags.tag': { equals: 'slot:astronaut' } },
                { 'tags.tag': { equals: 'slot:city' } },
                { 'tags.tag': { equals: 'slot:whale' } },
              ],
            },
          ],
        },
        sort: '-publishedAt',
        limit: 12,
        depth: 1,
      }),
      payload.find({
        collection: 'posts',
        where: {
          and: [{ _status: { equals: 'published' } }, { featured: { equals: true } }],
        },
        sort: '-publishedAt',
        limit: 12,
        depth: 1,
      }),
    ])

    const combined = [
      ...pinnedRes.docs.map((d) => mapDoc(d as unknown as Record<string, unknown>)),
      ...featuredRes.docs.map((d) => mapDoc(d as unknown as Record<string, unknown>)),
      ...(fallbackRecent ?? []),
    ]

    const seen = new Set<string>()
    return combined.filter((p) => {
      const k = String(p.id)
      if (seen.has(k)) return false
      seen.add(k)
      return true
    })
  } catch (err) {
    console.error('[banlog/cms] getPaperWorldCandidates failed:', err)
    return fallbackRecent ?? []
  }
}

export async function getHomeEditorialBundle() {
  let dbError = false
  let posts: EditorialPost[] = []
  try {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'posts',
      where: { _status: { equals: 'published' } },
      sort: '-publishedAt',
      limit: 40,
      depth: 1,
    })
    posts = docs.map((d) => mapDoc(d as unknown as Record<string, unknown>))
  } catch (err) {
    console.error('[banlog/cms] getHomeEditorialBundle failed:', err)
    dbError = true
  }

  const [settings, paperWorldStories] = await Promise.all([
    getSiteSettings(),
    dbError ? Promise.resolve([]) : getPaperWorldCandidates(posts.slice(0, 12)),
  ])

  const hotNews = posts.filter((p) => p.zone === 'owl-tower').slice(0, 6)
  const videoFeatures = posts
    .filter((p) => p.format === 'video-feature' || p.zone === 'explorers-camp')
    .slice(0, 4)
  const shortReels = posts.filter((p) => p.format === 'short-reel').slice(0, 3)
  const spotlights = posts
    .filter((p) => p.zone === 'observatory' || p.zone === 'artifact-vault')
    .filter((p) => p.format !== 'short-reel')
    .slice(0, 3)

  return {
    settings,
    dbError,
    allPosts: posts,
    paperWorldStories,
    hotNews,
    videoFeatures,
    shortReels,
    spotlights,
  }
}
