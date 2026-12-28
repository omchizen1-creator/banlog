import type { MetadataRoute } from 'next'

/**
 * Pre-launch robots policy aligned with official Google Search Central guidance:
 * - Never combine `Disallow: /` with `noindex`, because blocking crawling prevents
 *   Googlebot from fetching the page and observing the `noindex` directive.
 * - While `BANLOG_ALLOW_PUBLIC_INDEXING !== 'true'`, public routes remain crawlable
 *   so crawlers observe `X-Robots-Tag: noindex, nofollow` and `<meta name="robots" content="noindex, nofollow" />`.
 */
export default function robots(): MetadataRoute.Robots {
  const allowPublicIndexing = process.env.BANLOG_ALLOW_PUBLIC_INDEXING === 'true'
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/admin/'],
      },
    ],
    ...(allowPublicIndexing && process.env.NEXT_PUBLIC_SITE_URL
      ? { sitemap: `${process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '')}/sitemap.xml` }
      : {}),
  }
}
