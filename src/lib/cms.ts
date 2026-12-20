import { getPayload, type Where } from 'payload'
import config from '@payload-config'
import {
  DEFAULT_SITE_CONFIG,
  FALLBACK_POSTS,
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
  } catch {
    return DEFAULT_SITE_CONFIG
  }
}

export async function getPublishedPosts(limit = 24): Promise<EditorialPost[]> {
  try {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'posts',
      where: { _status: { equals: 'published' } },
      sort: '-publishedAt',
      limit,
      depth: 1,
    })
    if (docs.length === 0) return FALLBACK_POSTS
    return docs.map((d) => mapDoc(d as unknown as Record<string, unknown>))
  } catch {
    return FALLBACK_POSTS
  }
}

export async function searchPublishedPosts({
  zone,
  query,
  format,
  limit = 24,
}: {
  zone?: ZoneId
  query?: string
  format?: ContentFormat
  limit?: number
}): Promise<EditorialPost[]> {
  try {
    const payload = await getPayload({ config })
    const conditions: Where[] = [{ _status: { equals: 'published' } }]
    if (zone) conditions.push({ zone: { equals: zone } })
    if (format) conditions.push({ format: { equals: format } })
    if (query && query.trim()) {
      const q = query.trim()
      conditions.push({
        or: [{ title: { like: q } }, { excerpt: { like: q } }],
      })
    }
    const { docs } = await payload.find({
      collection: 'posts',
      where: { and: conditions },
      sort: '-publishedAt',
      limit,
      depth: 1,
    })
    if (docs.length > 0) return docs.map((d) => mapDoc(d as unknown as Record<string, unknown>))
  } catch {
    // fall through to filtered fallback
  }

  return FALLBACK_POSTS.filter((p) => {
    if (zone && p.zone !== zone) return false
    if (format && p.format !== format) return false
    if (query && query.trim()) {
      const q = query.trim().toLowerCase()
      const hay = `${p.title} ${p.excerpt ?? ''} ${p.tags.join(' ')}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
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
  } catch {
    // fall through to demo fallback
  }

  const fallback = FALLBACK_POSTS.find((p) => p.slug === decoded)
  if (fallback) return { post: fallback, richContent: null }
  return null
}

export async function getHomeEditorialBundle() {
  const [posts, settings] = await Promise.all([getPublishedPosts(30), getSiteSettings()])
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
    hotNews: hotNews.length ? hotNews : FALLBACK_POSTS.filter((p) => p.zone === 'owl-tower'),
    videoFeatures: videoFeatures.length ? videoFeatures : FALLBACK_POSTS.filter((p) => p.zone === 'explorers-camp'),
    shortReels: shortReels.length ? shortReels : FALLBACK_POSTS.filter((p) => p.format === 'short-reel'),
    spotlights: spotlights.length
      ? spotlights
      : FALLBACK_POSTS.filter((p) => (p.zone === 'observatory' || p.zone === 'artifact-vault') && p.format !== 'short-reel'),
  }
}
