'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import type { EditorialPost } from '../../lib/zones'
import { ZONE_META } from '../../lib/zones'
import { resolvePaperWorldCompositions } from '../../lib/editorial-sections'
import {
  EnvironmentalEventScheduler,
  PAPER_WORLD_EVENT_DEFS,
  type ActiveEnvironmentalEvent,
} from '../../lib/living-world/eventScheduler'
import { usePreferencesStore } from '../../store/usePreferencesStore'

/**
 * Section 02 — «جهانِ بین سطرها» (The World Between the Lines)
 *
 * Living-Illustration Architecture (Stage 1.5):
 * - Cohesive wallpaper-grade day & night master illustrations (`world-day.webp` / `world-night.webp`)
 *   cross-faded smoothly according to real Tehran solar time (`solar.paperNightBlend`)
 * - Approved official Cobalt-Blue Origami Owl (`/assets/owl/origami-owl.webp`) standing stationary
 *   on the woven crimson bookmark ribbon with grounded contact shadow & solar lighting response
 * - Restrained, physically anchored micro-animations coordinated by `EnvironmentalEventScheduler`:
 *   gliding paper whale, tiny folded origami birds, floating paper city with miniature train & glowing
 *   windows, astronaut visor light glint, drifting loose pages, paper-corner lift & ribbon light breeze
 * - Real accessible DOM editorial headline integrated organically onto the open manuscript page surface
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
  const [activeEvents, setActiveEvents] = useState<ActiveEnvironmentalEvent[]>([])
  const [irisTransition, setIrisTransition] = useState<{ active: boolean; accent: string; title: string } | null>(null)

  const focusedStoryIndex = usePreferencesStore((s) => s.focusedStoryIndex)
  const setFocusedStoryIndex = usePreferencesStore((s) => s.setFocusedStoryIndex)
  const companionMode = usePreferencesStore((s) => s.companionMode)
  const solar = usePreferencesStore((s) => s.solar)

  const compositions = useMemo(() => resolvePaperWorldCompositions(stories), [stories])
  const safeIndex = compositions.length > 0 ? focusedStoryIndex % compositions.length : 0
  const activeStory = compositions[safeIndex] ?? null

  const astronautIdx = compositions.findIndex((c) => c.templateId === 'astronaut-visor')
  const cityIdx = compositions.findIndex((c) => c.templateId === 'floating-city')
  const whaleIdx = compositions.findIndex((c) => c.templateId === 'surreal-whale')

  // Track section visibility so living micro-animations pause cleanly when offscreen
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((e) => e.isIntersecting))
      },
      { rootMargin: '220px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Centralized EnvironmentalEventScheduler for natural, non-looping Paper World events
  useEffect(() => {
    const scheduler = new EnvironmentalEventScheduler(PAPER_WORLD_EVENT_DEFS)
    scheduler.setBudget(companionMode)
    const unsub = scheduler.subscribe((events) => setActiveEvents(events))

    const syncVisibility = () => {
      if (inView && !document.hidden && companionMode !== 'off') {
        scheduler.start()
      } else {
        scheduler.stop()
      }
    }

    syncVisibility()
    document.addEventListener('visibilitychange', syncVisibility)
    return () => {
      document.removeEventListener('visibilitychange', syncVisibility)
      unsub()
      scheduler.stop()
    }
  }, [inView, companionMode])

  const hasEvent = (type: ActiveEnvironmentalEvent['type']) =>
    activeEvents.some((ev) => ev.type === type)

  const motionPaused = !inView || companionMode === 'off'
  const motionReduced = companionMode === 'reduced'
  const nightBlend = solar.paperNightBlend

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
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || companionMode !== 'full') {
      return
    }
    e.preventDefault()
    setIrisTransition({ active: true, accent, title })
    window.setTimeout(() => {
      router.push(`/news/${slug}`)
    }, 420)
  }

  return (
    <section
      id="paper-world"
      ref={sectionRef}
      className={`pw-section ${motionPaused ? 'is-paused' : ''} ${motionReduced ? 'is-reduced' : ''}`}
      data-universe-theme="dark"
      data-section-label="جهانِ بین سطرها"
      data-solar-phase={solar.phase}
      aria-label="جهانِ بین سطرها — فصل کاغذی بان‌لاگ"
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

      {/* Layer 0: Cohesive Wallpaper-Grade Day & Night Paper-World Master Artwork */}
      <div className="pw-stage" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/paper-world/world-day.webp"
          alt=""
          className="pw-master-art pw-master-art--day"
          loading="eager"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/paper-world/world-night.webp"
          alt=""
          className="pw-master-art pw-master-art--night"
          style={{ opacity: nightBlend }}
          loading="eager"
        />

        {/* Atmospheric seam blending smoothly from the Castle into the Paper World */}
        <div className="pw-paper-veil" />

        {/* Subtle drifting high-altitude paper clouds & sunlit dust */}
        <div className="pw-clouds" style={{ opacity: Math.max(0.18, 0.55 - nightBlend * 0.32) }} />
        <div className="pw-dust-layer" />

        {/* Subtle Mars Visor Glint anchored directly onto the Astronaut's visor */}
        <div className={`pw-visor-glint ${hasEvent('paper-visor-glint') ? 'is-active' : ''}`} />

        {/* Subtle Ribbon Breeze Shimmer anchored along the foreground crimson ribbon */}
        <div className="pw-ribbon-shimmer" />

        {/* Loose Manuscript Pages drifting occasionally through the air */}
        <div className={`pw-loose-pages ${hasEvent('paper-loose-page') ? 'is-active' : ''}`}>
          <span className="pw-loose-page pw-loose-page--1" />
          <span className="pw-loose-page pw-loose-page--2" />
        </div>

        {/* Tiny Folded Origami Birds soaring gently in the distant sky */}
        <div className={`pw-origami-birds ${hasEvent('paper-distant-flock') ? 'is-flock' : ''}`}>
          <svg viewBox="0 0 60 32" className="pw-bird pw-bird--1">
            <path d="M2 18 L24 12 L30 2 L36 13 L58 16 L34 20 L30 30 L26 20 Z" fill="#f4ead5" opacity="0.88" />
          </svg>
          <svg viewBox="0 0 60 32" className="pw-bird pw-bird--2">
            <path d="M2 18 L24 12 L30 2 L36 13 L58 16 L34 20 L30 30 L26 20 Z" fill="#efe1c5" opacity="0.74" />
          </svg>
          <svg viewBox="0 0 60 32" className="pw-bird pw-bird--3">
            <path d="M2 18 L24 12 L30 2 L36 13 L58 16 L34 20 L30 30 L26 20 Z" fill="#e6d5b2" opacity="0.68" />
          </svg>
        </div>

        {/* Giant Engraved Paper Whale: 3-segment articulated paper rig (head/mid/tail phase-delayed fold motion) */}
        <div
          className={`pw-living-whale ${whaleIdx >= 0 && safeIndex === whaleIdx ? 'is-focused' : ''}`}
          data-testid="paper-world-whale"
          style={{ filter: nightBlend > 0.45 ? 'brightness(0.76) saturate(0.92)' : 'none' }}
        >
          <div className="pw-whale-rig">
            {/* Tail & fluke segment (gentle articulated paper-fold undulation) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/paper-world/flying-whale.webp"
              alt=""
              className="pw-whale-seg pw-whale-seg--tail"
              loading="eager"
            />
            {/* Mid torso & pectoral fin segment */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/paper-world/flying-whale.webp"
              alt=""
              className="pw-whale-seg pw-whale-seg--mid"
              loading="eager"
            />
            {/* Sculpted head & front body segment */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/paper-world/flying-whale.webp"
              alt=""
              className="pw-whale-seg pw-whale-seg--head"
              loading="eager"
            />
          </div>
        </div>

        {/* Floating Brutalist Paper City in the mid-right sky with detailed curved-track miniature train */}
        <div
          className={`pw-living-city ${cityIdx >= 0 && safeIndex === cityIdx ? 'is-focused' : ''}`}
          data-testid="paper-world-city"
          style={{ filter: nightBlend > 0.45 ? 'brightness(0.78) contrast(1.06)' : 'none' }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/paper-world/future-city.webp"
            alt=""
            className="pw-living-city__img"
            loading="eager"
          />
          {/* Detailed miniature locomotive + connected passenger carriages gliding along curved occluded viaduct */}
          <div
            className={`pw-city-viaduct ${hasEvent('paper-train-pass') ? 'is-passing' : ''} ${nightBlend > 0.42 ? 'is-night' : ''}`}
            data-testid="paper-world-train"
          >
            <svg viewBox="0 0 120 26" className="pw-mini-train" aria-hidden>
              {/* Soft warm headlight cone */}
              <polygon points="108,14 120,10 120,20" fill="rgba(255,230,150,0.45)" />
              {/* Locomotive */}
              <g>
                <rect x="82" y="9" width="26" height="10" rx="2" fill="#3a2e25" stroke="#e9dcc2" strokeWidth="0.7" />
                <rect x="84" y="6" width="9" height="4" rx="1" fill="#524034" />
                <rect x="100" y="5" width="3.5" height="5" rx="0.8" fill="#2b211a" />
                <circle cx="101.7" cy="3.2" r="2.1" fill="rgba(247,238,218,0.65)" />
                <rect x="86" y="11" width="4" height="3.5" rx="0.6" fill="#ffdf86" />
                <rect x="93" y="11" width="4" height="3.5" rx="0.6" fill="#ffdf86" />
                <circle cx="88" cy="20.5" r="2.2" fill="#1b1613" />
                <circle cx="96" cy="20.5" r="2.2" fill="#1b1613" />
                <circle cx="103" cy="20.5" r="2.2" fill="#1b1613" />
              </g>
              {/* Coupling */}
              <line x1="78" y1="16" x2="82" y2="16" stroke="#2a211b" strokeWidth="1.4" />
              {/* Carriage 1 */}
              <g>
                <rect x="52" y="10" width="26" height="9" rx="1.6" fill="#b8251e" stroke="#f5e9d0" strokeWidth="0.65" />
                <rect x="54" y="8.5" width="22" height="2" rx="0.8" fill="#efe2c6" />
                <rect x="55" y="12" width="4.5" height="3.5" rx="0.6" fill="#ffe499" />
                <rect x="62.5" y="12" width="4.5" height="3.5" rx="0.6" fill="#ffe499" />
                <rect x="70" y="12" width="4.5" height="3.5" rx="0.6" fill="#ffe499" />
                <circle cx="58" cy="20.5" r="2" fill="#1b1613" />
                <circle cx="72" cy="20.5" r="2" fill="#1b1613" />
              </g>
              {/* Coupling */}
              <line x1="48" y1="16" x2="52" y2="16" stroke="#2a211b" strokeWidth="1.4" />
              {/* Carriage 2 */}
              <g>
                <rect x="22" y="10" width="26" height="9" rx="1.6" fill="#b8251e" stroke="#f5e9d0" strokeWidth="0.65" />
                <rect x="24" y="8.5" width="22" height="2" rx="0.8" fill="#efe2c6" />
                <rect x="25" y="12" width="4.5" height="3.5" rx="0.6" fill="#ffe499" />
                <rect x="32.5" y="12" width="4.5" height="3.5" rx="0.6" fill="#ffe499" />
                <rect x="40" y="12" width="4.5" height="3.5" rx="0.6" fill="#ffe499" />
                <circle cx="28" cy="20.5" r="2" fill="#1b1613" />
                <circle cx="42" cy="20.5" r="2" fill="#1b1613" />
              </g>
              {/* Coupling */}
              <line x1="18" y1="16" x2="22" y2="16" stroke="#2a211b" strokeWidth="1.4" />
              {/* Observation Caboose */}
              <g>
                <rect x="2" y="10.5" width="16" height="8.5" rx="1.5" fill="#9a1e18" stroke="#f5e9d0" strokeWidth="0.65" />
                <rect x="5" y="12.2" width="4.5" height="3.2" rx="0.6" fill="#ffe499" />
                <rect x="11.5" y="12.2" width="4" height="3.2" rx="0.6" fill="#ffe499" />
                <circle cx="7" cy="20.5" r="1.9" fill="#1b1613" />
                <circle cx="14" cy="20.5" r="1.9" fill="#1b1613" />
              </g>
            </svg>
          </div>
          {/* Tiny warm illuminated windows */}
          <div
            className={`pw-city-windows ${hasEvent('paper-city-window-glow') || nightBlend > 0.45 ? 'is-lit' : ''}`}
          >
            <i style={{ left: '34%', top: '36%' }} />
            <i style={{ left: '42%', top: '42%' }} />
            <i style={{ left: '53%', top: '34%' }} />
            <i style={{ left: '60%', top: '45%' }} />
            <i style={{ left: '47%', top: '52%' }} />
          </div>
        </div>

        {/* Approved Official Cobalt-Blue Origami Owl perched naturally on the woven crimson ribbon */}
        <figure
          className="pw-ribbon-owl"
          data-testid="paper-world-origami-owl"
          aria-label="جغد اوریگامی آبی کبالت بان‌لاگ نشسته روی ربان سرخ"
        >
          <span className="pw-ribbon-owl__ambient-shadow" />
          <span className="pw-ribbon-owl__contact-shadow" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/owl/origami-owl.webp"
            alt="جغد اوریگامی آبی کبالت بان‌لاگ"
            className="pw-ribbon-owl__img"
            style={{ filter: solar.owlTintCss }}
            loading="eager"
          />
        </figure>
      </div>

      {/* Interactive Story Anchor Pins over the Artwork (Accessible Buttons) */}
      {compositions.length > 0 && (
        <div className="pw-anchors" aria-label="انتخاب داستان‌های جهان کاغذی">
          {astronautIdx >= 0 && (
            <button
              type="button"
              className={`pw-anchor pw-anchor--astronaut ${safeIndex === astronautIdx ? 'is-focused' : ''}`}
              onClick={() => setFocusedStoryIndex(astronautIdx)}
              aria-label={`انتخاب داستان فضانورد: ${compositions[astronautIdx].post.title}`}
            >
              <span className="pw-pin-dot" />
              <span className="pw-pin-tag">{compositions[astronautIdx].pinLabel}</span>
            </button>
          )}
          {cityIdx >= 0 && (
            <button
              type="button"
              className={`pw-anchor pw-anchor--city ${safeIndex === cityIdx ? 'is-focused' : ''}`}
              onClick={() => setFocusedStoryIndex(cityIdx)}
              aria-label={`انتخاب داستان شهر معلق: ${compositions[cityIdx].post.title}`}
            >
              <span className="pw-pin-dot" />
              <span className="pw-pin-tag">{compositions[cityIdx].pinLabel}</span>
            </button>
          )}
          {whaleIdx >= 0 && (
            <button
              type="button"
              className={`pw-anchor pw-anchor--whale ${safeIndex === whaleIdx ? 'is-focused' : ''}`}
              onClick={() => setFocusedStoryIndex(whaleIdx)}
              aria-label={`انتخاب داستان نهنگ کاغذی: ${compositions[whaleIdx].post.title}`}
            >
              <span className="pw-pin-dot" />
              <span className="pw-pin-tag">{compositions[whaleIdx].pinLabel}</span>
            </button>
          )}
        </div>
      )}

      {/* Main Sculptural Persian Display Title anchored cleanly in the upper-right sky */}
      <header className="pw-header">
        <span className="pw-kicker" suppressHydrationWarning>
          فصل ۰۲ · روایت‌های برگزیده · {solar.faLabel}
        </span>
        <h2 className="pw-title">
          جهانِ بین
          <br />
          سطرها
        </h2>
        <p className="pw-subtitle">
          از دل کاغذهای تاخورده و ربان سرخ نشانک، داستان‌های زندهٔ فناوری، گیمینگ و سینما سر برمی‌آورند.
        </p>
      </header>

      {/* Organic Integrated Editorial Sheet sitting directly on the open cream manuscript page */}
      <div className="pw-foreground">
        {activeStory ? (
          <article
            className={`pw-manuscript-sheet ${hasEvent('paper-corner-lift') ? 'is-corner-lifted' : ''}`}
            data-template={activeStory.templateId}
            data-match-reason={activeStory.matchReason}
          >
            <div className="pw-manuscript-sheet__meta">
              <span className="pw-manuscript-sheet__zone">
                {ZONE_META[activeStory.post.zone]?.faShort ?? 'برگزیده'}
              </span>
              <span className="pw-manuscript-sheet__dot">•</span>
              <span>{activeStory.post.readingTime ?? 5} دقیقه مطالعه</span>
              <span className="pw-manuscript-sheet__dot">•</span>
              <span>{activeStory.post.authorName || 'تحریریه بان‌لاگ'}</span>
            </div>

            <h3 className="pw-manuscript-sheet__title">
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
              <p className="pw-manuscript-sheet__excerpt">{activeStory.post.excerpt}</p>
            )}

            <div className="pw-manuscript-sheet__actions">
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
          <div className="pw-manuscript-sheet pw-manuscript-sheet--empty" role="status">
            <h3 className="pw-manuscript-sheet__title">
              {dbError ? 'خطا در دریافت مطالب از پایگاه‌داده' : 'هنوز مطلب منتشرشده‌ای در این بخش ثبت نشده است'}
            </h3>
            <p className="pw-manuscript-sheet__excerpt">
              بان‌لاگ هرگز مطالب ساختگی یا نمایشی را جایگزین خطای پایگاه‌داده نمی‌کند.
            </p>
            <Link href="/news" className="pw-read-cta">
              <span>مشاهدهٔ آرشیو مطالب</span>
              <ArrowUpLeft size={16} aria-hidden />
            </Link>
          </div>
        )}

        {/* Bottom-Left Story Stepper (`01 — 03`) positioned clearly above BottomDock */}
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
