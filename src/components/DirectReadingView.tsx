'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowUpLeft, Clock, Search, Sparkles } from 'lucide-react'
import type { EditorialPost, ZoneId } from '../lib/zones'
import { ZONE_META } from '../lib/zones'
import { usePreferencesStore } from '../store/usePreferencesStore'

const FILTER_TABS: { key: 'all' | ZoneId; label: string }[] = [
  { key: 'all', label: 'همه مطالب' },
  { key: 'owl-tower', label: 'فناوری و تازه‌ها' },
  { key: 'explorers-camp', label: 'گیمینگ و تحلیل' },
  { key: 'observatory', label: 'سینما و ویدیو' },
  { key: 'artifact-vault', label: 'بررسی محصولات' },
]

function formatFaDate(iso?: string | null): string {
  if (!iso) return ''
  try {
    return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' }).format(new Date(iso))
  } catch {
    return ''
  }
}

function normalizeFa(str: string): string {
  return str.toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک').trim()
}

/**
 * Clean, fast, distraction-free Direct Reading Mode alongside the Cinematic Universe.
 * Lets visitors read, filter and search real CMS articles immediately without waiting
 * for 3D or scroll animations, and switch back to the cinematic world anytime.
 */
export function DirectReadingView({
  posts,
  dbError,
}: {
  posts: EditorialPost[]
  dbError?: boolean
}) {
  const [zone, setZone] = useState<'all' | ZoneId>('all')
  const [query, setQuery] = useState('')
  const setReadingMode = usePreferencesStore((s) => s.setReadingMode)

  const filtered = useMemo(() => {
    const q = normalizeFa(query)
    return posts.filter((p) => {
      if (zone !== 'all' && p.zone !== zone) return false
      if (!q) return true
      const hay = normalizeFa(`${p.title} ${p.excerpt ?? ''} ${p.tags.join(' ')}`)
      return hay.includes(q)
    })
  }, [posts, zone, query])

  return (
    <main className="direct-view" aria-label="حالت مطالعهٔ مستقیم بان‌لاگ">
      <div className="direct-view__wrap">
        <header className="direct-view__head">
          <div>
            <span className="direct-view__kicker">بان‌لاگ · حالت مطالعهٔ مستقیم</span>
            <h1>تازه‌ترین خبرها، تحلیل‌ها و گزارش‌های تحریریه</h1>
            <p>دسترسی سریع، خوانا و بدون انیمیشن به تمامی مطالب منتشرشده در پایگاه‌دادهٔ بان‌لاگ.</p>
          </div>
          <button
            type="button"
            className="direct-view__switch"
            onClick={() => setReadingMode('cinematic')}
          >
            <Sparkles size={15} aria-hidden />
            <span>بازگشت به جهان سینمایی</span>
          </button>
        </header>

        <div className="direct-view__controls">
          <div className="direct-view__tabs" role="tablist" aria-label="فیلتر موضوعی">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={zone === tab.key}
                className={`direct-view__tab ${zone === tab.key ? 'is-active' : ''}`}
                onClick={() => setZone(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <label className="direct-view__search">
            <Search size={15} aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جست‌وجو در تیتر، خلاصه یا برچسب..."
              aria-label="جست‌وجو در مطالب"
            />
          </label>
        </div>

        {dbError ? (
          <div className="direct-view__empty" role="alert">
            <h2>خطا در اتصال به پایگاه‌دادهٔ مطالب</h2>
            <p>امکان بارگذاری مطالب واقعی وجود نداشت. هیچ دادهٔ نمایشی یا ساختگی جایگزین نشده است.</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="direct-view__empty" role="status">
            <h2>مطلبی با این فیلتر یافت نشد</h2>
            <p>فیلتر دسته‌بندی یا عبارت جست‌وجو را تغییر دهید.</p>
          </div>
        ) : (
          <div className="direct-view__grid">
            {filtered.map((post) => (
              <article key={String(post.id)} className="direct-card">
                <div className="direct-card__meta">
                  <span className="direct-card__zone">{ZONE_META[post.zone]?.faShort ?? 'مطلب'}</span>
                  {post.publishedAt && <time dateTime={post.publishedAt}>{formatFaDate(post.publishedAt)}</time>}
                  <span className="direct-card__readtime">
                    <Clock size={12} aria-hidden />
                    {post.readingTime ?? 4} دقیقه
                  </span>
                </div>

                <h2 className="direct-card__title">
                  <Link href={`/news/${post.slug}`}>{post.title}</Link>
                </h2>

                {post.excerpt && <p className="direct-card__excerpt">{post.excerpt}</p>}

                <div className="direct-card__foot">
                  <span className="direct-card__author">{post.authorName || 'تحریریه بان‌لاگ'}</span>
                  <Link href={`/news/${post.slug}`} className="direct-card__cta">
                    <span>مطالعه</span>
                    <ArrowUpLeft size={14} aria-hidden />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
