import Link from 'next/link'
import { ArrowUpLeft, Clock, Search } from 'lucide-react'
import { EditorialNav } from '../../../components/EditorialNav'
import { searchPublishedPosts } from '../../../lib/cms'
import { ZONE_META, type ContentFormat, type ZoneId } from '../../../lib/zones'

export const dynamic = 'force-dynamic'

const CAT_MAP: Record<string, { label: string; zone?: ZoneId; format?: ContentFormat }> = {
  all: { label: 'همه مطالب' },
  tech: { label: 'فناوری', zone: 'owl-tower' },
  gaming: { label: 'گیمینگ', zone: 'explorers-camp' },
  cinema: { label: 'سینما', zone: 'observatory' },
  analysis: { label: 'تحلیل', format: 'deep-analysis' },
  video: { label: 'ویدیو', format: 'video-feature' },
  reviews: { label: 'بررسی محصولات', zone: 'artifact-vault' },
}

function formatFaDate(iso?: string | null): string {
  if (!iso) return ''
  try {
    return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' }).format(new Date(iso))
  } catch {
    return ''
  }
}

export default async function NewsArchivePage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string; q?: string; page?: string }>
}) {
  const sp = await searchParams
  const catKey = sp.cat && CAT_MAP[sp.cat] ? sp.cat : 'all'
  const catCfg = CAT_MAP[catKey]
  const query = typeof sp.q === 'string' ? sp.q.trim() : ''
  const page = Math.max(1, Number(sp.page) || 1)

  const res = await searchPublishedPosts({
    zone: catCfg.zone,
    format: catCfg.format,
    query: query || undefined,
    limit: 12,
    page,
  })

  return (
    <div className="archive-page">
      <EditorialNav showModeSwitch={false} />
      <main className="direct-view" aria-label="آرشیو و جست‌وجوی مطالب بان‌لاگ">
        <div className="direct-view__wrap">
          <header className="direct-view__head">
            <div>
              <span className="direct-view__kicker">آرشیو نشریه بان‌لاگ</span>
              <h1>{catCfg.label}</h1>
              <p>
                {res.dbError
                  ? 'خطا در اتصال به پایگاه‌داده.'
                  : `${res.totalDocs} مطلب منتشرشده قابل دسترسی مستقیم و سرور-رندر.`}
              </p>
            </div>
            <Link href="/" className="direct-view__switch">
              بازگشت به جهان سینمایی ↗
            </Link>
          </header>

          <div className="direct-view__controls">
            <nav className="direct-view__tabs" aria-label="فیلتر دسته‌بندی آرشیو">
              {Object.entries(CAT_MAP).map(([key, item]) => (
                <Link
                  key={key}
                  href={key === 'all' ? '/news' : `/news?cat=${key}`}
                  className={`direct-view__tab ${catKey === key ? 'is-active' : ''}`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <form action="/news" method="get" className="direct-view__search">
              {catKey !== 'all' && <input type="hidden" name="cat" value={catKey} />}
              <Search size={15} aria-hidden />
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder="جست‌وجو در آرشیو مطالب..."
                aria-label="جست‌وجو در آرشیو"
              />
            </form>
          </div>

          {res.dbError ? (
            <div className="direct-view__empty" role="alert">
              <h2>خطا در بارگذاری مطالب از پایگاه‌داده</h2>
              <p>هیچ محتوای نمایشی یا جعلی جایگزین نشده است.</p>
            </div>
          ) : res.docs.length === 0 ? (
            <div className="direct-view__empty" role="status">
              <h2>مطلبی یافت نشد</h2>
              <p>عبارت جست‌وجو یا دستهٔ انتخابی را تغییر دهید.</p>
            </div>
          ) : (
            <div className="direct-view__grid">
              {res.docs.map((post) => (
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

          {res.totalPages > 1 && (
            <nav className="archive-pagination" aria-label="صفحه‌بندی آرشیو">
              {page > 1 && (
                <Link
                  href={`/news?${new URLSearchParams({
                    ...(catKey !== 'all' ? { cat: catKey } : {}),
                    ...(query ? { q: query } : {}),
                    page: String(page - 1),
                  }).toString()}`}
                  className="direct-view__tab"
                >
                  صفحه قبل
                </Link>
              )}
              <span className="archive-pagination__info">
                صفحه {page} از {res.totalPages}
              </span>
              {page < res.totalPages && (
                <Link
                  href={`/news?${new URLSearchParams({
                    ...(catKey !== 'all' ? { cat: catKey } : {}),
                    ...(query ? { q: query } : {}),
                    page: String(page + 1),
                  }).toString()}`}
                  className="direct-view__tab"
                >
                  صفحه بعد
                </Link>
              )}
            </nav>
          )}
        </div>
      </main>
    </div>
  )
}
