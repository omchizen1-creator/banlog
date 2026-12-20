'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { ZONE_META, type EditorialPost, type SiteConfig } from '../../lib/zones'

const ZONE_FALLBACK_COVER: Record<string, string> = {
  'owl-tower': '/assets/editorial/oled.webp',
  'explorers-camp': '/assets/editorial/handheld.webp',
  observatory: '/assets/editorial/cinema.webp',
  'artifact-vault': '/assets/editorial/headphones.webp',
}

interface TocItem {
  id: string
  text: string
}

/**
 * Approved Design 1 — Dark Suho Editorial Cinema Article Reader (`/news/[slug]`):
 * - Full-bleed dark cinematic hero dissolving into `#05070b` obsidian
 * - Live 2px reading progress hairline + floating minimal dark-glass Reading Bottom Dock
 * - Sticky side rail: auto-detected TOC, font-size A+/A-, bookmark, share, and Digitalban video-review store CTA
 * - Bottom Suggested Articles: compact side-by-side horizontal scrolling strip (NEVER stacked vertically!)
 */
export function ArticleReader({
  post,
  related,
  settings,
  richTextNode,
}: {
  post: EditorialPost
  related: EditorialPost[]
  settings: SiteConfig
  richTextNode: ReactNode
}) {
  const bodyRef = useRef<HTMLDivElement>(null)
  const railRef = useRef<HTMLDivElement>(null)

  const [progress, setProgress] = useState(0)
  const [fontSize, setFontSize] = useState(16)
  const [saved, setSaved] = useState(false)
  const [toast, setToast] = useState('')
  const [toc, setToc] = useState<TocItem[]>([])

  const zoneMeta = ZONE_META[post.zone]
  const coverSrc = post.heroImageUrl || ZONE_FALLBACK_COVER[post.zone] || '/assets/editorial/oled.webp'
  const storeUrl =
    post.storeProduct?.enabled && post.storeProduct.productUrl
      ? post.storeProduct.productUrl
      : settings.storeUrl
  const storeTitle =
    post.storeProduct?.enabled && post.storeProduct.productName
      ? post.storeProduct.productName
      : `بررسی ویدیویی و خرید در ${settings.storeName}`

  const ping = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2600)
  }

  // Track reading progress on window scroll
  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      setProgress(Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100))))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Load saved bookmark state & extract H2 headings for sticky TOC
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const stored = JSON.parse(localStorage.getItem('banlog-saved') || '[]') as string[]
        setSaved(stored.includes(post.slug))
      } catch {
        // ignore storage errors
      }

      const root = bodyRef.current
      if (!root) return
      const headings = Array.from(root.querySelectorAll('h2, h3'))
      const items: TocItem[] = headings.map((el, i) => {
        const id = el.id || `sec-${i + 1}`
        el.id = id
        return { id, text: el.textContent?.trim() || `بخش ${i + 1}` }
      })
      setToc(items)
    })
  }, [post.slug])

  const toggleSave = () => {
    try {
      const stored = JSON.parse(localStorage.getItem('banlog-saved') || '[]') as string[]
      const next = saved ? stored.filter((s) => s !== post.slug) : [...new Set([...stored, post.slug])]
      localStorage.setItem('banlog-saved', JSON.stringify(next))
    } catch {
      // ignore storage errors
    }
    setSaved((v) => !v)
    ping(saved ? 'از فهرست مطالعه حذف شد.' : '✓ این مطلب برای مطالعهٔ بعدی ذخیره شد.')
  }

  const copyShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      ping('✓ لینک مقاله کپی شد.')
    } catch {
      ping('لینک از نوار آدرس آمادهٔ اشتراک است.')
    }
  }

  const scrollRail = (dir: -1 | 1) => {
    const el = railRef.current
    if (!el) return
    el.scrollBy({ left: dir * 290, behavior: 'smooth' })
  }

  return (
    <div className="sart-page" dir="rtl">
      {/* Top 2px live reading progress hairline */}
      <div className="sart-prog" aria-hidden>
        <div className="sart-prog__fill" style={{ width: `${Math.max(3, progress)}%` }} />
      </div>

      {toast && <div className="sart-toast">{toast}</div>}

      {/* Full-bleed Dark Cinematic Suho Hero */}
      <header className="sart-hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={coverSrc} alt={post.heroImageAlt || post.title} className="sart-hero__img" />
        <div className="sart-hero__inner">
          <nav className="sart-crumb" aria-label="مسیر صفحه">
            <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/brand/owl-logo.webp"
                alt="بان‌لاگ"
                width={20}
                height={20}
                style={{ width: 20, height: 20, objectFit: 'contain' }}
              />
              <span>بازگشت به بان‌لاگ</span>
            </Link>
            <span>/</span>
            <span>{zoneMeta?.faTitle ?? 'تحریریهٔ بان‌لاگ'}</span>
            <span>·</span>
            <span>{post.readingTime} دقیقه مطالعه</span>
          </nav>

          <h1>{post.title}</h1>

          <div className="sart-byline">
            <span>
              نویسنده: <b>{post.authorName || 'تحریریهٔ بان‌لاگ'}</b>
            </span>
            {post.publishedAt && (
              <time dateTime={post.publishedAt}>
                {new Date(post.publishedAt).toLocaleDateString('fa-IR', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </time>
            )}
            {typeof post.rating === 'number' && (
              <span className="sart-score">امتیاز تحریریه: {post.rating} / 10</span>
            )}
          </div>
        </div>
      </header>

      {/* Main 2-Column Reading Canvas */}
      <div className="sart-grid">
        <article ref={bodyRef} className="sart-body" style={{ fontSize: `${fontSize}px` }}>
          {post.excerpt && <p className="sart-lead">{post.excerpt}</p>}

          {richTextNode ? (
            <div className="sart-richtext">{richTextNode}</div>
          ) : (
            <div className="sart-richtext">
              <h2 id="sec-1">۱. نگاه تحریریهٔ بان‌لاگ به این خبر و تحلیل</h2>
              <p>
                در دنیای پرتلاطم فناوری و سرگرمی، درک تصویر بزرگ‌تر مهم‌تر از تیترهای گذراست. تیم تحریریهٔ بان‌لاگ در این گزارش، جزئیات فنی، روند بازار و اثر واقعی این تغییر بر تجربهٔ کاربران و گیمرها را موشکافانه بررسی می‌کند.
              </p>
              <blockquote>
                «بان‌لاگ مرکز خبر، تحلیل عمیق و روایت دقیق تکنولوژی، گیمینگ و سینماست؛ و هرجا به بررسی ویدیویی کالا و خرید مطمئن نیاز باشد، پل مستقیم شما به فروشگاه دیجیتال‌بان است.»
              </blockquote>
              <h2 id="sec-2">۲. جمع‌بندی و مسیر بررسی ویدیویی</h2>
              <p>
                برای تماشای بررسی‌های ویدیویی عملی محصولات مرتبط، مقایسهٔ قیمت روز و انتخاب آگاهانه، می‌توانید از کارت پیوند مستقیم دیجیتال‌بان در ستون کناری وارد صفحهٔ اختصاصی کالا شوید.
              </p>
            </div>
          )}

          {post.tags.length > 0 && (
            <div className="sart-tags">
              {post.tags.map((t) => (
                <span key={t}>#{t}</span>
              ))}
            </div>
          )}
        </article>

        {/* Sticky Side Rail: TOC + Tools + Digitalban Video-Review CTA */}
        <aside className="sart-side">
          {toc.length > 0 && (
            <div className="sart-box">
              <div className="sart-box__title">فهرست بخش‌های مقاله</div>
              <div className="sart-toc">
                {toc.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' })}
                  >
                    {item.text}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="sart-box">
            <div className="sart-box__title">ابزار مطالعه</div>
            <div className="sart-tools">
              <button type="button" onClick={() => setFontSize((f) => Math.min(20, f + 1))}>A+</button>
              <button type="button" onClick={() => setFontSize((f) => Math.max(14, f - 1))}>A-</button>
              <button type="button" onClick={toggleSave}>{saved ? '★ ذخیره شد' : '☆ ذخیره'}</button>
              <button type="button" onClick={copyShare}>اشتراک</button>
            </div>
          </div>

          <div className="sart-store">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={coverSrc} alt={storeTitle} />
            <div className="sart-store__body">
              <span className="sart-store__kicker">بررسی ویدیویی در دیجیتال‌بان</span>
              <strong>{storeTitle}</strong>
              <p>
                در بان‌لاگ تحلیل و خبر را بخوانید و برای تماشای بررسی ویدیویی کامل کالا و خرید مطمئن وارد فروشگاه دیجیتال‌بان شوید.
              </p>
              {post.storeProduct?.productPrice && (
                <span className="sart-store__price">{post.storeProduct.productPrice}</span>
              )}
              <a href={storeUrl} target="_blank" rel="noreferrer" className="sart-store__cta">
                <span>مشاهده در دیجیتال‌بان</span>
                <span>↗</span>
              </a>
            </div>
          </div>
        </aside>
      </div>

      {/* COMPACT HORIZONTAL SCROLLABLE SUGGESTED ARTICLES RAIL (NEVER STACKED VERTICALLY!) */}
      {related.length > 0 && (
        <section className="sart-related" aria-label="مطالب پیشنهادی">
          <div className="sart-related__head">
            <div>
              <span className="sart-related__kicker">ادامهٔ مطالعه در بان‌لاگ</span>
              <h2>مطالب پیشنهادی</h2>
            </div>
            <div className="sart-related__arrows">
              <button type="button" onClick={() => scrollRail(1)} aria-label="قبلی">→</button>
              <button type="button" onClick={() => scrollRail(-1)} aria-label="بعدی">←</button>
            </div>
          </div>

          <div ref={railRef} className="sart-rail">
            {related.map((item) => {
              const itemCover =
                item.heroImageUrl || ZONE_FALLBACK_COVER[item.zone] || '/assets/editorial/oled.webp'
              const itemZone = ZONE_META[item.zone]?.faTitle ?? 'بان‌لاگ'
              return (
                <Link key={String(item.id)} href={`/news/${item.slug}`} className="sart-rcard">
                  <div className="sart-rcard__media">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={itemCover} alt={item.title} />
                    <span>{item.readingTime} دقیقه</span>
                  </div>
                  <div className="sart-rcard__body">
                    <small>{itemZone}</small>
                    <strong>{item.title}</strong>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {/* Minimal Floating Dark-Glass Reading Bottom Dock */}
      <nav className="sart-dock" aria-label="ناوبری مقاله">
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          ↑ ابتدای متن
        </button>
        <span className="sart-dock__pct">مطالعه {progress}٪</span>
        <a href={storeUrl} target="_blank" rel="noreferrer" className="sart-dock__store">
          دیجیتال‌بان ↗
        </a>
      </nav>
    </div>
  )
}
