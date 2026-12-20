import { getPayload } from 'payload'
import config from '@payload-config'
import { World } from '../../components/World'
import type { NewsItem } from '../../hud/Hud'

export const revalidate = 60

async function getOwlTowerNews(): Promise<NewsItem[]> {
  try {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'posts',
      where: { and: [{ zone: { equals: 'owl-tower' } }, { _status: { equals: 'published' } }] },
      sort: '-publishedAt',
      limit: 6,
      depth: 0,
    })
    return docs.map((d) => ({
      id: d.id,
      title: String(d.title),
      slug: String(d.slug ?? d.id),
      excerpt: (d.excerpt as string | null) ?? null,
      publishedAt: (d.publishedAt as string | null) ?? null,
    }))
  } catch (e) {
    console.warn('[BANLOG] could not load news from CMS', e)
    return []
  }
}

export default async function Home() {
  const news = await getOwlTowerNews()
  return <World news={news} />
}
