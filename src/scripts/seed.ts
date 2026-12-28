import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'
import { DEFAULT_SITE_CONFIG } from '../lib/zones'
import { SEED_EDITORIAL_FIXTURES as FALLBACK_POSTS } from '../lib/dev-fixtures'

function makeRichText(paragraphs: string[]) {
  return {
    root: {
      type: 'root',
      format: '' as const,
      indent: 0,
      version: 1,
      direction: 'rtl' as const,
      children: paragraphs.map((text) => ({
        type: 'paragraph',
        format: '' as const,
        indent: 0,
        version: 1,
        direction: 'rtl' as const,
        children: [
          {
            type: 'text',
            detail: 0,
            format: 0,
            mode: 'normal',
            style: '',
            text,
            version: 1,
          },
        ],
      })),
    },
  }
}

async function seed() {
  const payload = await getPayload({ config })

  // 1. Update SiteSettings global
  await payload.updateGlobal({
    slug: 'site-settings',
    data: DEFAULT_SITE_CONFIG,
    overrideAccess: true,
  })

  // 2. Seed editorial posts idempotently
  let created = 0
  for (const item of FALLBACK_POSTS) {
    const existing = await payload.find({
      collection: 'posts',
      where: { slug: { equals: item.slug } },
      limit: 1,
      overrideAccess: true,
    })
    if (existing.docs.length > 0) continue

    await payload.create({
      collection: 'posts',
      overrideAccess: true,
      data: {
        title: item.title,
        slug: item.slug,
        zone: item.zone,
        format: item.format,
        featured: Boolean(item.featured),
        workflow: 'approved',
        _status: 'published',
        excerpt: item.excerpt ?? undefined,
        videoDuration: item.videoDuration ?? undefined,
        readingTime: item.readingTime ?? 5,
        rating: item.rating ?? undefined,
        accentColor: item.accentColor ?? undefined,
        tags: item.tags.map((tag) => ({ tag })),
        publishedAt: item.publishedAt ?? new Date().toISOString(),
        storeProduct: item.storeProduct
          ? {
              enabled: Boolean(item.storeProduct.enabled),
              productName: item.storeProduct.productName ?? undefined,
              productPrice: item.storeProduct.productPrice ?? undefined,
              productUrl: item.storeProduct.productUrl ?? undefined,
            }
          : undefined,
        content: makeRichText([
          item.excerpt || item.title,
          'تیم تحریریه و استودیوی ویدیوی بان‌لاگ (وابسته به فروشگاه دیجیتال‌بان) این موضوع را با رویکردی دقیق، بی‌طرفانه و کاربردی برای مخاطبان فارسی‌زبان بررسی کرده است.',
          'برای مشاهدهٔ مشخصات فنی، ویدیوی آنباکس و بررسی موجودی محصولات مرتبط می‌توانید مستقیماً به فروشگاه دیجیتال‌بان (digitalban.ir) مراجعه کنید.',
        ]),
      },
    })
    created++
  }

  console.log(`✔ BANLOG seed complete: ${created} new post(s) created, SiteSettings synced.`)
  process.exit(0)
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
