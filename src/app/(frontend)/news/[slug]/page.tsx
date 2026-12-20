import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { getPostBySlug, getPublishedPosts, getSiteSettings } from '@/lib/cms'
import { ArticleReader } from '@/components/article/ArticleReader'

export const revalidate = 60

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const data = await getPostBySlug(slug)
  if (!data) return { title: 'مطلب یافت نشد — بان‌لاگ' }
  return {
    title: `${data.post.title} — بان‌لاگ`,
    description: data.post.excerpt || 'اخبار و تحلیل‌های تخصصی تکنولوژی، گیمینگ و سینما در بان‌لاگ.',
  }
}

export default async function NewsArticle({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [data, allPosts, settings] = await Promise.all([
    getPostBySlug(slug),
    getPublishedPosts(12),
    getSiteSettings(),
  ])

  if (!data) notFound()

  const related = allPosts.filter((p) => p.slug !== data.post.slug).slice(0, 8)
  const richTextNode = data.richContent ? (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <RichText data={data.richContent as any} />
  ) : null

  return (
    <ArticleReader
      post={data.post}
      related={related}
      settings={settings}
      richTextNode={richTextNode}
    />
  )
}
