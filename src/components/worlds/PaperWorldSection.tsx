'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, ArrowUpLeft } from 'lucide-react'
import type { EditorialPost } from '../../lib/zones'
import { ZONE_META } from '../../lib/zones'
import { resolvePaperWorldCompositions } from '../../lib/editorial-sections'
import { usePreferencesStore } from '../../store/usePreferencesStore'

const PaperWorldCanvas = dynamic(
  () => import('./PaperWorldCanvas').then((m) => m.PaperWorldCanvas),
  { ssr: false },
)

/**
 * Section 02 — «جهانِ بین سطرها» (The World Between the Lines)
 *
 * Interactive depth-aware paper-engineering universe derived from the approved art direction:
 * - Rich cobalt-ultramarine sky & bold sculptural Persian display title
 * - Multi-plane layered Persian manuscript paper cliffs & canyon depth parallax
 * - 3D woven crimson bookmark ribbon + living folded Cobalt-Blue Origami Owl (`PaperWorldCanvas`)
 * - Reusable CMS-driven sculptural editorial compositions (Astronaut visor, Floating City, Flying Whale)
 * - Signature visor/iris expansion transition into real `/news/[slug]` article pages with graceful fallback
 */
export function PaperWorldSection({
  stories,
  dbError,
}: {
  stories: EditorialPost[]
  dbError?: boolean
}) {
  const router = useRouter()
  const sectionRef = useRef<HTMLElement>(null)
  const [inView, setInView] = useState(false)
  const [parallax, setParallax] = useState({ x: 0, y: 0, scroll: 0 })
  const [irisTransition, setIrisTransition] = useState<{ active: boolean; accent: string; title: string } | null>(null)

  const focusedStoryIndex = usePreferencesStore((s) => s.focusedStoryIndex)
  const setFocusedStoryIndex = usePreferencesStore((s) => s.setFocusedStoryIndex)
  const setCuriousTarget = usePreferencesStore((s) => s.setCuriousTarget)
  const companionMode = usePreferencesStore((s) => s.companionMode)

  const compositions = useMemo(() => resolvePaperWorldCompositions(stories), [stories])
  const safeIndex = compositions.length > 0 ? focusedStoryIndex % compositions.length : 0
  const activeStory = compositions[safeIndex] ?? null

  // Coordinated lifecycle: only run WebGL & parallax listeners while Section 02 is near the viewport
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((e) => e.isIntersecting))
      },
      { rootMargin: '240px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Depth-aware scroll separation (disabled under reduced motion)
  useEffect(() => {
    if (!inView || companionMode === 'reduced') return
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const el = sectionRef.current
        if (!el) return
        const rect = el.getBoundingClientRect()
        const norm = Math.max(-1, Math.min(1, -rect.top / Math.max(1, window.innerHeight)))
        setParallax((prev) => ({ ...prev, scroll: norm }))
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
    }
  }, [inView, companionMode])

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (companionMode === 'reduced') return
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
    setParallax((prev) => ({ ...prev, x: nx, y: ny }))
  }

  const stepStory = (delta: number) => {
    if (compositions.length === 0) return
    const next = (safeIndex + delta + compositions.length) % compositions.length
    setFocusedStoryIndex(next)
  }

  const openArticleWithTransition = (
    e: React.MouseEvent<HTMLAnchorElement>,
    slug: string,
    accent: string,
    title: string,
  ) => {
    // Allow standard browser behavior on modifier clicks or reduced-motion preference
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || companionMode === 'reduced') {
      return
    }
    e.preventDefault()
    setIrisTransition({ active: true, accent, title })
    window.setTimeout(() => {
      router.push(`/news/${slug}`)
    }, 460)
  }

  const px = companionMode === 'reduced' ? 0 : parallax.x
  const py = companionMode === 'reduced' ? 0 : parallax.y
  const ps = companionMode === 'reduced' ? 0 : parallax.scroll

  return (
    <section
      id="paper-world"
      ref={sectionRef}
      className="pw-section"
      data-universe-theme="dark"
      data-section-label="جهانِ بین سطرها"
      aria-label="جهانِ بین سطرها — فصل کاغذی بان‌لاگ"
      onPointerMove={handlePointerMove}
    >
      {/* Signature visor/iris story-entry transition overlay */}
      {irisTransition?.active && (
        <div
          className="pw-iris-transition"
          style={{ ['--iris-accent' as string]: irisTransition.accent }}
          aria-live="polite"
        >
          <div className="pw-iris-ring" />
          <p className="pw-iris-label">{irisTransition.title}</p>
        </div>
      )}

      {/* Layer 0: Rich Cobalt-Ultramarine Editorial Sky + Paper-Fold Transition Seam */}
      <div className="pw-sky" aria-hidden />
      <div className="pw-paper-veil" aria-hidden />

      {/* Main Display Title (sculptural Persian typography anchored top-right) */}
      <header className="pw-header">
        <span className="pw-kicker">فصل ۰۲ · روایت‌های برگزیده</span>
        <h2 className="pw-title">
          جهانِ بین
          <br />
          سطرها
        </h2>
        <p className="pw-subtitle">
          از دل کاغذهای تاخورده و ربان سرخ نشانک، داستان‌های زندهٔ فناوری، گیمینگ و سینما سر برمی‌آورند.
        </p>
      </header>

      {/* Layer 1: Sculptural Paper-Craft Editorial Setpieces (Reusable CMS-bound compositions) */}
      {compositions.length > 0 && (
        <div className="pw-sculptures" aria-label="چیدمان مجسمه‌های کاغذی داستان‌ها">
          {/* Setpiece 3 (Upper-Left Sky): Engraved Paper Flying Whale */}
          {compositions[2] && (
            <button
              type="button"
              className={`pw-sculpture pw-sculpture--whale ${safeIndex === 2 ? 'is-focused' : ''}`}
              style={{
                transform: `translate3d(${px * -16}px, ${py * -10 + ps * -18}px, 0)`,
              }}
              onClick={() => setFocusedStoryIndex(2)}
              onMouseEnter={() => setCuriousTarget({ active: true, nx: -0.75, ny: 0.45, label: compositions[2].post.title })}
              onMouseLeave={() => setCuriousTarget({ active: false, nx: 0, ny: 0 })}
              aria-label={`انتخاب داستان سوم: ${compositions[2].post.title}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={compositions[2].sculptureSrc} alt={compositions[2].sculptureAlt} loading="eager" />
              <span className="pw-pin pw-pin--whale">
                <i className="pw-pin-dot" />
                <span className="pw-pin-tag">{compositions[2].post.title.slice(0, 34)}…</span>
              </span>
            </button>
          )}

          {/* Setpiece 1 (Center-Left Monumental): Manuscript Paper Astronaut + Reflective Mars Visor */}
          {compositions[0] && (
            <button
              type="button"
              className={`pw-sculpture pw-sculpture--astronaut ${safeIndex === 0 ? 'is-focused' : ''}`}
              style={{
                transform: `translate3d(${px * -9}px, ${py * -7 + ps * 14}px, 0)`,
              }}
              onClick={() => setFocusedStoryIndex(0)}
              onMouseEnter={() => setCuriousTarget({ active: true, nx: -0.35, ny: 0.2, label: compositions[0].post.title })}
              onMouseLeave={() => setCuriousTarget({ active: false, nx: 0, ny: 0 })}
              aria-label={`انتخاب داستان اول: ${compositions[0].post.title}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={compositions[0].sculptureSrc} alt={compositions[0].sculptureAlt} loading="eager" />
              <span className="pw-visor-pin" aria-hidden>
                <i className="pw-pin-dot" />
              </span>
            </button>
          )}

          {/* Setpiece 2 (Right-Mid Sky): Floating Brutalist Paper Future City */}
          {compositions[1] && (
            <button
              type="button"
              className={`pw-sculpture pw-sculpture--city ${safeIndex === 1 ? 'is-focused' : ''}`}
              style={{
                transform: `translate3d(${px * 15}px, ${py * -11 + ps * -14}px, 0)`,
              }}
              onClick={() => setFocusedStoryIndex(1)}
              onMouseEnter={() => setCuriousTarget({ active: true, nx: 0.65, ny: 0.25, label: compositions[1].post.title })}
              onMouseLeave={() => setCuriousTarget({ active: false, nx: 0, ny: 0 })}
              aria-label={`انتخاب داستان دوم: ${compositions[1].post.title}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={compositions[1].sculptureSrc} alt={compositions[1].sculptureAlt} loading="eager" />
              <span className="pw-pin pw-pin--city">
                <i className="pw-pin-dot" />
                <span className="pw-pin-tag">{compositions[1].post.title.slice(0, 32)}…</span>
              </span>
            </button>
          )}
        </div>
      )}

      {/* Layer 2: Depth-Separated Persian Manuscript Paper Cliffs & Book-Page Canyon */}
      <div
        className="pw-cliffs pw-cliffs--far"
        style={{ transform: `translate3d(${px * -6}px, ${ps * 12}px, 0)` }}
        aria-hidden
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/paper-world/manuscript-cliffs.webp" alt="" />
      </div>
      <div
        className="pw-cliffs pw-cliffs--near"
        style={{ transform: `translate3d(${px * 12}px, ${ps * -18}px, 0)` }}
        aria-hidden
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/paper-world/manuscript-cliffs.webp" alt="" />
      </div>

      {/* Layer 3: Interactive 3D Crimson Bookmark Ribbon + Living Cobalt Origami Owl */}
      <PaperWorldCanvas active={inView} />

      {/* Layer 4: Real Accessible Torn-Paper Editorial Story Card (bound live to CMS post) */}
      <div className="pw-foreground">
        {activeStory ? (
          <article
            className="pw-story-card"
            onMouseEnter={() =>
              setCuriousTarget({
                active: true,
                nx: safeIndex === 1 ? 0.55 : -0.4,
                ny: -0.1,
                label: activeStory.post.title,
              })
            }
            onMouseLeave={() => setCuriousTarget({ active: false, nx: 0, ny: 0 })}
          >
            <div className="pw-story-card__meta">
              <span className="pw-story-card__zone">
                {ZONE_META[activeStory.post.zone]?.faShort ?? 'برگزیده'}
              </span>
              <span className="pw-story-card__dot">•</span>
              <span>{activeStory.post.readingTime ?? 5} دقیقه مطالعه</span>
              <span className="pw-story-card__dot">•</span>
              <span>{activeStory.post.authorName || 'تحریریه بان‌لاگ'}</span>
            </div>

            <h3 className="pw-story-card__title">
              <Link
                href={`/news/${activeStory.post.slug}`}
                onClick={(e) =>
                  openArticleWithTransition(e, activeStory.post.slug, activeStory.accentHex, activeStory.post.title)
                }
              >
                {activeStory.post.title}
              </Link>
            </h3>

            {activeStory.post.excerpt && (
              <p className="pw-story-card__excerpt">{activeStory.post.excerpt}</p>
            )}

            <div className="pw-story-card__actions">
              <Link
                href={`/news/${activeStory.post.slug}`}
                className="pw-read-cta"
                onClick={(e) =>
                  openArticleWithTransition(e, activeStory.post.slug, activeStory.accentHex, activeStory.post.title)
                }
              >
                <span>مطالعه کنید</span>
                <ArrowUpLeft size={16} aria-hidden />
              </Link>
              <Link href="/news" className="pw-archive-link">
                همهٔ مطالب آرشیو
              </Link>
            </div>
          </article>
        ) : (
          <div className="pw-story-card pw-story-card--empty" role="status">
            <h3 className="pw-story-card__title">
              {dbError ? 'خطا در دریافت مطالب از پایگاه‌داده' : 'هنوز مطلب منتشرشده‌ای در این بخش ثبت نشده است'}
            </h3>
            <p className="pw-story-card__excerpt">
              بان‌لاگ هرگز مطالب ساختگی یا نمایشی را جایگزین خطای پایگاه‌داده نمی‌کند.
            </p>
            <Link href="/news" className="pw-read-cta">
              <span>مشاهدهٔ آرشیو مطالب</span>
              <ArrowUpLeft size={16} aria-hidden />
            </Link>
          </div>
        )}

        {/* Bottom-Left Story Stepper (`01 — 03`) matching approved art direction */}
        {compositions.length > 1 && (
          <div className="pw-stepper" role="region" aria-label="جابه‌جایی میان داستان‌های جهان کاغذی">
            <button
              type="button"
              className="pw-stepper__btn"
              onClick={() => stepStory(-1)}
              aria-label="داستان قبلی"
            >
              <ChevronRight size={17} />
            </button>
            <span className="pw-stepper__count" aria-live="polite">
              {String(safeIndex + 1).padStart(2, '0')} — {String(compositions.length).padStart(2, '0')}
            </span>
            <span className="pw-stepper__bar" aria-hidden>
              <span
                className="pw-stepper__fill"
                style={{ width: `${((safeIndex + 1) / compositions.length) * 100}%` }}
              />
            </span>
            <button
              type="button"
              className="pw-stepper__btn"
              onClick={() => stepStory(1)}
              aria-label="داستان بعدی"
            >
              <ChevronLeft size={17} />
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
