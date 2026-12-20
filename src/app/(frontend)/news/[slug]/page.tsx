import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@payload-config'
import { RichText } from '@payloadcms/richtext-lexical/react'

export const revalidate = 60

export default async function NewsArticle({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'posts',
    where: { and: [{ slug: { equals: decodeURIComponent(slug) } }, { _status: { equals: 'published' } }] },
    limit: 1,
    depth: 1,
  })
  const post = docs[0]
  if (!post) notFound()

  return (
    <main className="article">
      <Link href="/" className="article__back">← بازگشت به قلعه</Link>
      <p className="article__zone">برج جغدها</p>
      <h1>{String(post.title)}</h1>
      {post.publishedAt && <time>{new Date(String(post.publishedAt)).toLocaleDateString('fa-IR')}</time>}
      {post.excerpt && <p className="article__lead">{String(post.excerpt)}</p>}
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      {post.content && <RichText data={post.content as any} className="article__body" />}
    </main>
  )
}
